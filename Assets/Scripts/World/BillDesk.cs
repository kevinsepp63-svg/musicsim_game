using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class BillDesk : Interactable
    {
        public override string GetPrompt() => "Bills & mail";
        public override void Interact() => GameUI.Instance.OpenWindow("Bills", body =>
        {
            var b = BillsManager.Instance;
            GUILayout.Label($"Rent: €{b.rent:0.00} / month");
            GUILayout.Label($"Electricity: ~€{b.electricityBase + (Inventory.Instance.HasEquipment("computer") ? b.electricityComputer : 0):0.00} / month");
            GUILayout.Label($"Next payment: day {b.NextDueDay} (auto-paid from bank, then cash)");
            GUILayout.Label($"Overdue: €{b.Overdue:0.00}");
            GUI.enabled = b.Overdue > 0;
            if (GUILayout.Button("Pay overdue bills")) b.PayOverdue();
            GUI.enabled = true;
        });
    }
}
