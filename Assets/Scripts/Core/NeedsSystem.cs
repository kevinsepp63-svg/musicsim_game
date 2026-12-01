using System;
using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>Hunger, energy, hygiene, stress, happiness (all 0..100, higher = better except stress).</summary>
    public class NeedsSystem : MonoBehaviour
    {
        public static NeedsSystem Instance { get; private set; }

        [Range(0, 100)] public float hunger = 80;     // 100 = full
        [Range(0, 100)] public float energy = 90;
        [Range(0, 100)] public float hygiene = 85;
        [Range(0, 100)] public float stress = 10;     // 100 = max stress
        [Range(0, 100)] public float happiness = 60;

        // per in-game hour
        public float hungerDecay = 4f, energyDecay = 3.5f, hygieneDecay = 2f;

        public event Action OnChanged;
        public bool IsAwake { get; set; } = true;

        void Awake() { Instance = this; }

        void Start()
        {
            if (GameClock.Instance) GameClock.Instance.OnHourChanged += Tick;
        }

        void OnDestroy()
        {
            if (GameClock.Instance) GameClock.Instance.OnHourChanged -= Tick;
        }

        void Tick(int hour)
        {
            hunger = Mathf.Clamp(hunger - hungerDecay, 0, 100);
            energy = Mathf.Clamp(energy - energyDecay, 0, 100);
            hygiene = Mathf.Clamp(hygiene - hygieneDecay, 0, 100);

            // neglect raises stress and lowers happiness
            float neglect = 0;
            if (hunger < 25) neglect += 1;
            if (energy < 25) neglect += 1;
            if (hygiene < 25) neglect += 1;
            stress = Mathf.Clamp(stress + neglect * 2f - 0.3f, 0, 100);
            happiness = Mathf.Clamp(happiness - neglect * 1.5f - stress * 0.01f, 0, 100);
            OnChanged?.Invoke();
        }

        public void Apply(float dHunger, float dEnergy, float dHygiene, float dHappiness, float dStress = 0)
        {
            hunger = Mathf.Clamp(hunger + dHunger, 0, 100);
            energy = Mathf.Clamp(energy + dEnergy, 0, 100);
            hygiene = Mathf.Clamp(hygiene + dHygiene, 0, 100);
            happiness = Mathf.Clamp(happiness + dHappiness, 0, 100);
            stress = Mathf.Clamp(stress + dStress, 0, 100);
            OnChanged?.Invoke();
        }

        /// <summary>0.4 .. 1.0 multiplier applied to work pay and (later) music quality.</summary>
        public float PerformanceMultiplier
        {
            get
            {
                float basic = (hunger + energy + hygiene) / 300f;           // 0..1
                float mood = (happiness / 100f) * 0.3f + (1f - stress / 100f) * 0.2f; // 0..0.5
                return Mathf.Clamp(0.4f + basic * 0.4f + mood * 0.4f, 0.4f, 1f);
            }
        }
    }
}
