using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class WorkplaceDesk : Interactable
    {
        public string workplaceName = "Supermarket";
        public List<JobData> jobsOffered = new List<JobData>();

        public override string GetPrompt() => JobManager.Instance.OnShift ? "Talk to the manager" : $"{workplaceName}: jobs & clock in";

        public override void Interact() => GameUI.Instance.OpenWindow(workplaceName + " — Staff desk", Draw);

        void Draw(Rect body)
        {
            var jm = JobManager.Instance;
            if (jm.CurrentJob)
            {
                GUILayout.Label($"Your job: {jm.CurrentJob.title} (€{jm.CurrentWage:0.00}/h)");
                if (jm.OnShift)
                {
                    GUILayout.Label($"On shift. Tasks {jm.TasksDone}/{jm.CurrentJob.tasksPerShift} — do '{jm.CurrentJob.taskName}' at the work stations.");
                    if (GUILayout.Button("Leave early (no pay)")) jm.LeaveEarly();
                }
                else
                {
                    jm.CanClockIn(out var reason);
                    GUILayout.Label($"Shift: {jm.CurrentJob.shiftStartHour:00}:00, {jm.CurrentJob.shiftLengthHours}h.");
                    if (GUILayout.Button("Clock in")) { jm.ClockIn(); }
                    if (!string.IsNullOrEmpty(reason)) GUILayout.Label(reason);
                    if (GUILayout.Button("Quit job")) jm.Quit();
                }
                GUILayout.Space(10);
            }
            GUILayout.Label("Open positions", GUI.skin.box);
            foreach (var job in jobsOffered)
            {
                if (!job) continue;
                GUILayout.BeginHorizontal(GUI.skin.box);
                GUILayout.Label($"{job.title}\n€{job.hourlyWage:0.00}/h · {job.shiftStartHour:00}:00 for {job.shiftLengthHours}h · task: {job.taskName}\n{job.description}", GUILayout.Width(360));
                GUI.enabled = jm.CurrentJob != job && !jm.OnShift;
                if (GUILayout.Button(jm.CurrentJob == job ? "Current" : "Apply", GUILayout.Width(70))) jm.Apply(job);
                GUI.enabled = true;
                GUILayout.EndHorizontal();
            }
        }
    }
}
