using System;
using System.Collections.Generic;
using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>Owned items by id, plus a registry so saved ids can be turned back into ItemData.</summary>
    public class Inventory : MonoBehaviour
    {
        public static Inventory Instance { get; private set; }

        [Tooltip("Every ItemData that can exist in the game (needed for loading saves).")]
        public List<ItemData> registry = new List<ItemData>();

        readonly Dictionary<string, int> counts = new Dictionary<string, int>();
        public event Action OnChanged;

        void Awake() { Instance = this; }

        public ItemData Find(string id) => registry.Find(i => i && i.id == id);
        public int Count(string id) => counts.TryGetValue(id, out var c) ? c : 0;
        public bool Has(string id) => Count(id) > 0;

        public bool HasEquipment(string key)
        {
            foreach (var kv in counts)
            {
                var item = Find(kv.Key);
                if (item && kv.Value > 0 && item.equipmentKey == key) return true;
            }
            return false;
        }

        public void Add(ItemData item, int n = 1)
        {
            counts[item.id] = Count(item.id) + n; OnChanged?.Invoke();
        }

        public bool Remove(ItemData item, int n = 1)
        {
            if (Count(item.id) < n) return false;
            counts[item.id] -= n; OnChanged?.Invoke(); return true;
        }

        public IEnumerable<KeyValuePair<ItemData, int>> All()
        {
            foreach (var kv in counts)
            {
                if (kv.Value <= 0) continue;
                var item = Find(kv.Key);
                if (item) yield return new KeyValuePair<ItemData, int>(item, kv.Value);
            }
        }

        public bool Consume(ItemData item)
        {
            if (!item.consumable || !Remove(item)) return false;
            NeedsSystem.Instance.Apply(item.hunger, item.energy, item.hygiene, item.happiness, item.stress);
            return true;
        }

        public Dictionary<string, int> Snapshot() => new Dictionary<string, int>(counts);

        public void Restore(List<string> ids, List<int> amounts)
        {
            counts.Clear();
            for (int i = 0; i < ids.Count; i++) counts[ids[i]] = amounts[i];
            OnChanged?.Invoke();
        }
    }
}
