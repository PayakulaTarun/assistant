import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.jobstores.sqlalchemy import SQLAlchemyJobStore
from apscheduler.triggers.cron import CronTrigger
from operator_core.brain.router import BASE_DIR

logger = logging.getLogger("automation.scheduler")

def execute_scheduled_task(command_payload: str):
    """The callback function that triggers when the schedule hits."""
    logger.info("\n" + "!"*50)
    logger.info(f"[AUTOMATIC TRIGGER WAKEUP]")
    logger.info(f"Executing scheduled payload: {command_payload}")
    # In the full system, this loops back into `engine.run_workflow(intent="EXECUTION", user_query=command_payload)`
    logger.info("!"*50 + "\n")

class AutomationScheduler:
    def __init__(self):
        """Initializes the background temporal scheduler bounded to our persistent DB."""
        # Using the same database file area as the memory block
        db_path = BASE_DIR / "operator_core" / "memory" / "jarvis_automation.db"
        
        jobstores = {
            'default': SQLAlchemyJobStore(url=f'sqlite:///{db_path}')
        }
        
        self.scheduler = BackgroundScheduler(jobstores=jobstores)
        try:
            self.scheduler.start()
            logger.info("Background Automation Scheduler Online.")
        except Exception as e:
            logger.error(f"Failed to start scheduler: {e}")

    def register_job(self, params: dict):
        """Adds a job to the timeline based on parsed dictates."""
        payload = params.get("payload")
        
        if params.get("interval", 0) > 0:
            logger.info(f"Registering interval job: every {params['interval']} seconds -> '{payload}'")
            self.scheduler.add_job(
                execute_scheduled_task, 
                'interval', 
                seconds=params['interval'], 
                args=[payload]
            )
        elif params.get("cron"):
            cron_expr = params["cron"].strip()
            logger.info(f"Registering CRON job ({cron_expr}) -> '{payload}'")
            self.scheduler.add_job(
                execute_scheduled_task, 
                CronTrigger.from_crontab(cron_expr), 
                args=[payload]
            )
        else:
            logger.error("No valid interval or cron string provided to scheduler.")
