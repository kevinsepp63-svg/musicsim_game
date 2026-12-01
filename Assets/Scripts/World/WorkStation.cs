using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class WorkStation : Interactable
    {
        public float cooldown = 3f;
        float readyAt;

        public override string GetPrompt()
        {
            var jm = JobManager.Instance;
            if (!jm.OnShift) return "Work station (clock in first)";
            if (Time.time < readyAt) return "Working...";
            return jm.CurrentJob.taskName;
        }

        public override void Interact()
        {
            var jm = JobManager.Instance;
            if (!jm.OnShift) { Notifier.Notify("You're not on shift. Clock in at the staff desk."); return; }
            if (Time.time < readyAt) return;
            if (jm.TasksDone >= jm.CurrentJob.tasksPerShift) { Notifier.Notify("All tasks done — wait for the shift to finish to be paid."); return; }
            readyAt = Time.time + cooldown;
            jm.DoTask();
            // each task takes some game time so the shift length matters
            GameClock.Instance.Advance(jm.CurrentJob.shiftLengthHours / (float)jm.CurrentJob.tasksPerShift * 0.9f);
        }
    }
}
