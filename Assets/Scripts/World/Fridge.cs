using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class Fridge : Interactable
    {
        public override string GetPrompt() => "Fridge / kitchen";
        public override void Interact() => GameUI.Instance.OpenWindow("Kitchen", Draw);

        void Draw(Rect body)
        {
            bool any = false;
            foreach (var kv in Inventory.Instance.All())
            {
                if (kv.Key.category != ItemCategory.Food) continue;
                any = true;
                GUILayout.BeginHorizontal();
                GUILayout.Label($"{kv.Key.displayName} ×{kv.Value}", GUILayout.Width(280));
                if (GUILayout.Button("Eat", GUILayout.Width(60)))
                {
                    GameClock.Instance.Advance(0.25f);
                    Inventory.Instance.Consume(kv.Key);
                    Notifier.Notify($"You ate {kv.Key.displayName}.");
                }
                GUILayout.EndHorizontal();
            }
            if (!any) GUILayout.Label("The fridge is empty. Buy groceries at the supermarket.");
        }
    }
}
