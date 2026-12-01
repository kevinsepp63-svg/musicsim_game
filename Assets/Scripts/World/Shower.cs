using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class Shower : Interactable
    {
        public override string GetPrompt() => "Take a shower";
        public override void Interact()
        {
            GameClock.Instance.Advance(0.3f);
            NeedsSystem.Instance.Apply(0, 0, 100, 4, -5);
            Notifier.Notify("You feel clean and fresh.");
        }
    }
}
