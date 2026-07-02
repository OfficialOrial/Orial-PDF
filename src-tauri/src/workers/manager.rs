use std::sync::Arc;
use tokio::sync::Mutex;

pub struct BackgroundTask {
    pub id: String,
    pub name: String,
}

pub struct WorkerManager {
    tasks: Arc<Mutex<Vec<BackgroundTask>>>,
}

impl WorkerManager {
    pub fn new() -> Self {
        Self { tasks: Arc::new(Mutex::new(Vec::new())) }
    }

    pub async fn submit<F, Fut, T>(&self, name: &str, task: F)
    where
        F: FnOnce() -> Fut + Send + 'static,
        Fut: std::future::Future<Output = T> + Send + 'static,
        T: Send + 'static,
    {
        let task_id = uuid::Uuid::new_v4().to_string();
        {
            let mut tasks = self.tasks.lock().await;
            tasks.push(BackgroundTask { id: task_id.clone(), name: name.to_string() });
        }

        let tasks = self.tasks.clone();
        tokio::spawn(async move {
            task().await;
            let mut tasks = tasks.lock().await;
            tasks.retain(|t| t.id != task_id);
        });
    }

    pub async fn active_count(&self) -> usize {
        self.tasks.lock().await.len()
    }
}
