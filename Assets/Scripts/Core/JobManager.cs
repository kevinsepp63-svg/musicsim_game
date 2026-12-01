using System;
using System.Collections.Generic;
using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>
    /// Handles applying for a job, clocking in, doing tasks and payday.
    /// Rules: clock in at the workplace within [start-1h, start+1h]; do tasks at work stations;
    /// shift ends automatically after its length -> pay = hours * wage * completion * performance.
    /// Leaving early forfeits pay. Pay goes to the bank account.
    /// </summary>
    public class JobManager : MonoBehaviour
    {
        public static JobManager Instance { get; private set; }

        public JobData CurrentJob { get; private set; }
        public int Level { get; private set; }
        public int ShiftsWorked { get; private set; }
        public bool OnShift { get; private set; }
        public int TasksDone { get; private set; }
        public float ShiftEndAbs { get; private set; } // absolute game hours
        public float ShiftStartAbs { get; private set; }

        public event Action OnChanged;

        void Awake() { Instance = this; }

        public float CurrentWage => CurrentJob ? CurrentJob.hourlyWage * (1f + Level * CurrentJob.promotionRaise) : 0f;
        static float Abs() => (GameClock.Instance.Day - 1) * 24f + GameClock.Instance.Hour;

        public void Apply(JobData job)
        {
            if (OnShift) { Notifier.Notify("Finish your shift before changing jobs."); return; }
            CurrentJob = job; Level = 0; ShiftsWorked = 0;
            Notifier.Notify($"You got the job: {job.title} (€{CurrentWage:0.00}/h, starts {job.shiftStartHour:00}:00).");
            OnChanged?.Invoke();
        }

        public void Quit()
        {
            if (OnShift) { Notifier.Notify("You can't quit in the middle of a shift."); return; }
            CurrentJob = null; OnChanged?.Invoke();
        }

        public bool CanClockIn(out string reason)
        {
            reason = "";
            if (!CurrentJob) { reason = "You don't have a job here. Apply first."; return false; }
            if (OnShift) { reason = "You are already on shift."; return false; }
            float h = GameClock.Instance.Hour, s = CurrentJob.shiftStartHour;
            float diff = Mathf.Abs(Mathf.DeltaAngle(h * 15f, s * 15f)) / 15f; // hours, wraps midnight
            if (diff > 1f) { reason = $"Your shift starts at {CurrentJob.shiftStartHour:00}:00. Come within an hour of that."; return false; }
            return true;
        }

        public void ClockIn()
        {
            if (!CanClockIn(out var reason)) { Notifier.Notify(reason); return; }
            OnShift = true; TasksDone = 0;
            ShiftStartAbs = Abs();
            ShiftEndAbs = ShiftStartAbs + CurrentJob.shiftLengthHours;
            Notifier.Notify($"Shift started. Complete {CurrentJob.tasksPerShift} × '{CurrentJob.taskName}' before {(GameClock.Instance.Hour + CurrentJob.shiftLengthHours) % 24:0}:00.");
            OnChanged?.Invoke();
        }

        public void DoTask()
        {
            if (!OnShift) { Notifier.Notify("Clock in first."); return; }
            TasksDone++;
            // tasks cost a little energy and hunger
            NeedsSystem.Instance.Apply(-1.5f, -2.5f, -1f, 0f, 0.8f);
            Notifier.Notify($"{CurrentJob.taskName}: {TasksDone}/{CurrentJob.tasksPerShift}", 2f);
            OnChanged?.Invoke();
        }

        void Update()
        {
            if (OnShift && Abs() >= ShiftEndAbs) EndShift(true);
        }

        public void LeaveEarly()
        {
            if (!OnShift) return;
            OnShift = false;
            Notifier.Notify("You walked off your shift and weren't paid.");
            NeedsSystem.Instance.Apply(0, 0, 0, -5, 8);
            OnChanged?.Invoke();
        }

        void EndShift(bool complete)
        {
            OnShift = false;
            float completion = Mathf.Clamp01((float)TasksDone / CurrentJob.tasksPerShift);
            float perf = NeedsSystem.Instance.PerformanceMultiplier;
            float pay = CurrentJob.shiftLengthHours * CurrentWage * completion * perf;
            pay = Mathf.Round(pay * 100f) / 100f;
            if (pay > 0) EconomyManager.Instance.Earn(pay, TxCategory.Salary, CurrentJob.title + " shift");
            ShiftsWorked++;
            Notifier.Notify($"Shift over. Tasks {TasksDone}/{CurrentJob.tasksPerShift}, performance {perf * 100:0}% → paid €{pay:0.00} to your bank.", 7f);
            if (ShiftsWorked % CurrentJob.shiftsPerPromotion == 0)
            {
                Level++;
                Notifier.Notify($"Promotion! Your wage is now €{CurrentWage:0.00}/h.", 7f);
            }
            NeedsSystem.Instance.Apply(0, 0, 0, completion >= 1f ? 3f : -2f, 0);
            OnChanged?.Invoke();
        }

        // ---- save/load ----
        public void Restore(JobData job, int level, int shifts)
        {
            CurrentJob = job; Level = level; ShiftsWorked = shifts; OnShift = false; OnChanged?.Invoke();
        }
    }
}
