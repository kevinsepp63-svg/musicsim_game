using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class ATM : Interactable
    {
        string amt = "100";
        public override string GetPrompt() => "Use ATM";
        public override void Interact() => GameUI.Instance.OpenWindow("ATM", body =>
        {
            var e = EconomyManager.Instance;
            GUILayout.Label($"Cash €{e.Cash:0.00}   Bank €{e.Bank:0.00}");
            amt = GUILayout.TextField(amt);
            float.TryParse(amt, out float a);
            GUILayout.BeginHorizontal();
            if (GUILayout.Button("Deposit")) { if (!e.Deposit(a)) Notifier.Notify("Not enough cash."); }
            if (GUILayout.Button("Withdraw")) { if (!e.Withdraw(a)) Notifier.Notify("Not enough in bank."); }
            GUILayout.EndHorizontal();
        });
    }
}
