using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class Bed : Interactable
    {
        public float wakeHour = 7f;
        public override string GetPrompt() => "Sleep until " + wakeHour.ToString("00") + ":00";

        public override void Interact()
        {
            var clock = GameClock.Instance;
            if (JobManager.Instance.OnShift) { Notifier.Notify("You can't sleep during your shift!"); return; }
            float h = clock.Hour;
            if (h > wakeHour && h < 20 && NeedsSystem.Instance.energy > 70) { Notifier.Notify("You're not tired. Try again in the evening."); return; }

            float hours = wakeHour - h; if (hours <= 0) hours += 24f;
            clock.SkipTo(wakeHour);                       // hourly systems (hunger decay etc.) still tick
            float rest = Mathf.Min(hours, 9f);
            NeedsSystem.Instance.Apply(0, rest * 11f + 10f, 0, rest > 6 ? 4f : 0f, -rest * 2.5f);
            Notifier.Notify($"You slept {hours:0} hours.");
            SaveSystem.Instance.Save(SaveSystem.AutoSlot, true);
        }
    }
}
