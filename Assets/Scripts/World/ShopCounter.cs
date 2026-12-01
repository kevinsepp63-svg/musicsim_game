using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    /// <summary>A shop. Assign the items it sells. Pay by cash or card; items go to the inventory.</summary>
    public class ShopCounter : Interactable
    {
        public string shopName = "Supermarket";
        public List<ItemData> stock = new List<ItemData>();
        [Tooltip("Optional opening/closing hours (24h). Leave both 0 for always open.")]
        public int opensAt = 0, closesAt = 0;
        bool useCard = false;

        public bool IsOpen()
        {
            if (opensAt == closesAt) return true;
            float h = GameClock.Instance.Hour;
            return opensAt < closesAt ? (h >= opensAt && h < closesAt) : (h >= opensAt || h < closesAt);
        }

        public override string GetPrompt() => IsOpen() ? $"Shop at {shopName}" : $"{shopName} (closed, opens {opensAt:00}:00)";

        public override void Interact()
        {
            if (!IsOpen()) { Notifier.Notify($"{shopName} is closed. Open {opensAt:00}:00–{closesAt:00}:00."); return; }
            GameUI.Instance.OpenWindow(shopName, Draw);
        }

        void Draw(Rect body)
        {
            var eco = EconomyManager.Instance;
            GUILayout.Label($"Cash €{eco.Cash:0.00}   Bank €{eco.Bank:0.00}");
            useCard = GUILayout.Toggle(useCard, " Pay by card (bank) instead of cash");
            GUILayout.Space(6);
            foreach (var item in stock)
            {
                if (!item) continue;
                bool owned = !string.IsNullOrEmpty(item.equipmentKey) && Inventory.Instance.HasEquipment(item.equipmentKey);
                GUILayout.BeginHorizontal();
                GUILayout.Label($"{item.displayName}  —  €{item.price:0.00}" + (item.category != ItemCategory.Equipment ? $"  (have {Inventory.Instance.Count(item.id)})" : ""), GUILayout.Width(330));
                GUI.enabled = !owned;
                if (GUILayout.Button(owned ? "Owned" : "Buy", GUILayout.Width(70))) Buy(item);
                GUI.enabled = true;
                GUILayout.EndHorizontal();
                if (!string.IsNullOrEmpty(item.description)) GUILayout.Label(item.description, GUI.skin.label);
            }
        }

        void Buy(ItemData item)
        {
            var cat = item.category == ItemCategory.Food ? TxCategory.Food : item.category == ItemCategory.Equipment ? TxCategory.Equipment : item.category == ItemCategory.Clothes ? TxCategory.Clothes : TxCategory.Other;
            if (EconomyManager.Instance.Spend(item.price, cat, item.displayName, useCard))
            {
                Inventory.Instance.Add(item);
                Notifier.Notify($"Bought {item.displayName} for €{item.price:0.00}.");
            }
        }
    }
}
