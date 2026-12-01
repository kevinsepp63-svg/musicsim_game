using System;
using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>In-game time. 1 real second = timeScale in-game seconds (default 1 real min = 1 game hour... see below).</summary>
    public class GameClock : MonoBehaviour
    {
        public static GameClock Instance { get; private set; }

        [Tooltip("Real seconds per in-game hour.")]
        public float realSecondsPerGameHour = 60f;
        public Light sun;

        public int Day { get; private set; } = 1;          // day 1 = first day
        public float Hour { get; private set; } = 8f;      // 0..24
        public bool Paused { get; set; }

        public event Action<int> OnHourChanged;
        public event Action<int> OnDayChanged;

        int lastWholeHour = 8;

        void Awake() { Instance = this; }

        void Update()
        {
            if (Paused) return;
            Advance(Time.deltaTime / realSecondsPerGameHour);
            if (sun) sun.transform.rotation = Quaternion.Euler((Hour / 24f) * 360f - 90f, 30f, 0f);
        }

        public void Advance(float hours)
        {
            Hour += hours;
            while (Hour >= 24f) { Hour -= 24f; Day++; OnDayChanged?.Invoke(Day); }
            int whole = Mathf.FloorToInt(Hour);
            while (lastWholeHour != whole)
            {
                lastWholeHour = (lastWholeHour + 1) % 24;
                OnHourChanged?.Invoke(lastWholeHour);
            }
        }

        public void SetTime(int day, float hour)
        {
            Day = day; Hour = hour; lastWholeHour = Mathf.FloorToInt(hour);
        }

        /// <summary>Skip forward to the given hour (next day if already past it).</summary>
        public void SkipTo(float targetHour)
        {
            float delta = targetHour - Hour;
            if (delta <= 0) delta += 24f;
            // advance in 1h steps so hourly systems (needs, shifts) still tick
            while (delta > 0f) { float step = Mathf.Min(1f, delta); Advance(step); delta -= step; }
        }

        public string TimeString() => $"{Mathf.FloorToInt(Hour):00}:{Mathf.FloorToInt((Hour % 1f) * 60f):00}";
    }
}
