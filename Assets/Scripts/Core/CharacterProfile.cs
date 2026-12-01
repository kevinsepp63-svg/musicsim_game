using System;
using UnityEngine;

namespace MusicSim.Core
{
    [Serializable]
    public class CharacterProfile
    {
        public string playerName = "Alex";
        public string genderPresentation = "Neutral";
        public string hairstyle = "Short";
        public string clothes = "Casual";
        public string accessory = "None";
        public Color skinTone = new Color(0.78f, 0.55f, 0.35f);

        public static readonly string[] GenderOptions = { "Neutral", "Feminine", "Masculine" };
        public static readonly string[] HairstyleOptions = { "Short", "Curly", "Braids", "Bald" };
        public static readonly string[] ClothesOptions = { "Casual", "Streetwear", "Formal", "Sport" };
        public static readonly string[] AccessoryOptions = { "None", "Glasses", "Hat", "Headphones" };
    }

    public class CharacterProfileManager : MonoBehaviour
    {
        public static CharacterProfileManager Instance { get; private set; }
        public CharacterProfile Profile = new CharacterProfile();

        void Awake() { Instance = this; }

        public void ApplyAppearance(GameObject player)
        {
            if (!player) return;
            foreach (var renderer in player.GetComponentsInChildren<Renderer>())
            {
                if (renderer.name == "Body" && renderer.sharedMaterial)
                    renderer.sharedMaterial.color = Profile.skinTone;
            }
        }
    }
}
