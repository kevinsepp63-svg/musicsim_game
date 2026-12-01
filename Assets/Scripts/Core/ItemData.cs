using UnityEngine;

namespace MusicSim.Core
{
    public enum ItemCategory { Food, Hygiene, Equipment, Clothes }

    /// <summary>Data-driven item. Create via Assets > Create > MusicSim > Item, or use the menu MusicSim > Create Default Items.</summary>
    [CreateAssetMenu(menuName = "MusicSim/Item", fileName = "NewItem")]
    public class ItemData : ScriptableObject
    {
        public string id;
        public string displayName;
        [TextArea] public string description;
        public ItemCategory category;
        public float price = 1f;

        [Header("Consumable effects (food/hygiene)")]
        public bool consumable;
        public float hunger, energy, hygiene, happiness, stress;

        [Header("Equipment")]
        [Tooltip("Placed in the apartment once bought, e.g. 'computer'.")]
        public string equipmentKey;
    }
}
