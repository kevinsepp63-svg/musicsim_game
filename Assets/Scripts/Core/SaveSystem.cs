using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace MusicSim.Core
{
    [Serializable]
    public class SaveData
    {
        public string playerName = "Player";
        public Vector3 position;
        public float yaw;
        public int day;
        public float hour;
        public float cash, bank, totalIncome, musicRevenue;
        public List<Transaction> ledger = new List<Transaction>();
        public List<string> itemIds = new List<string>();
        public List<int> itemCounts = new List<int>();
        public float hunger, energy, hygiene, stress, happiness;
        public string jobId;
        public int jobLevel, shiftsWorked;
        public float overdueRent, overdueElectricity;
        public string characterName;
        public string genderPresentation;
        public string hairstyle;
        public string clothes;
        public string accessory;
        public float skinR, skinG, skinB;
        public string musicProjectJson;
    }

    /// <summary>JSON save slots in Application.persistentDataPath + autosave every in-game morning and on sleep.</summary>
    public class SaveSystem : MonoBehaviour
    {
        public static SaveSystem Instance { get; private set; }

        public const int SlotCount = 3;
        public const int AutoSlot = 0; // slot 0 = autosave, 1..2 = manual
        public Transform player;
        public List<JobData> jobRegistry = new List<JobData>();
        public string playerName = "Player";

        void Awake() { Instance = this; }
        void Start() { GameClock.Instance.OnDayChanged += _ => Save(AutoSlot, true); }

        static string PathFor(int slot) => System.IO.Path.Combine(Application.persistentDataPath, $"save_{slot}.json");
        public static bool Exists(int slot) => File.Exists(PathFor(slot));

        public static string Describe(int slot)
        {
            if (!Exists(slot)) return "Empty";
            try
            {
                var d = JsonUtility.FromJson<SaveData>(File.ReadAllText(PathFor(slot)));
                return $"{d.playerName} — Day {d.day}, €{d.cash + d.bank:0}";
            }
            catch { return "Corrupt"; }
        }

        public void Save(int slot, bool quiet = false)
        {
            var eco = EconomyManager.Instance; var needs = NeedsSystem.Instance; var clock = GameClock.Instance;
            var inv = Inventory.Instance.Snapshot(); var job = JobManager.Instance; var bills = BillsManager.Instance;
            var profile = CharacterProfileManager.Instance.Profile;
            var d = new SaveData
            {
                playerName = playerName,
                position = player.position, yaw = player.eulerAngles.y,
                day = clock.Day, hour = clock.Hour,
                cash = eco.Cash, bank = eco.Bank, totalIncome = eco.TotalIncome, musicRevenue = eco.MusicRevenue,
                ledger = eco.Ledger,
                hunger = needs.hunger, energy = needs.energy, hygiene = needs.hygiene, stress = needs.stress, happiness = needs.happiness,
                jobId = job.CurrentJob ? job.CurrentJob.id : "", jobLevel = job.Level, shiftsWorked = job.ShiftsWorked,
                overdueRent = bills.OverdueRent, overdueElectricity = bills.OverdueElectricity,
                characterName = profile.playerName,
                genderPresentation = profile.genderPresentation,
                hairstyle = profile.hairstyle,
                clothes = profile.clothes,
                accessory = profile.accessory,
                skinR = profile.skinTone.r, skinG = profile.skinTone.g, skinB = profile.skinTone.b,
                musicProjectJson = MusicStudio.Instance.Project.ToJson()
            };
            foreach (var kv in inv) { d.itemIds.Add(kv.Key); d.itemCounts.Add(kv.Value); }
            File.WriteAllText(PathFor(slot), JsonUtility.ToJson(d, true));
            if (!quiet) Notifier.Notify($"Saved to slot {slot}.");
        }

        public bool Load(int slot)
        {
            if (!Exists(slot)) { Notifier.Notify("That slot is empty."); return false; }
            SaveData d;
            try { d = JsonUtility.FromJson<SaveData>(File.ReadAllText(PathFor(slot))); }
            catch (Exception e) { Debug.LogException(e); Notifier.Notify("Save file is corrupt."); return false; }

            playerName = d.playerName;
            var cc = player.GetComponent<CharacterController>();
            if (cc) cc.enabled = false;
            player.position = d.position; player.rotation = Quaternion.Euler(0, d.yaw, 0);
            if (cc) cc.enabled = true;

            GameClock.Instance.SetTime(d.day, d.hour);
            EconomyManager.Instance.Restore(d.cash, d.bank, d.totalIncome, d.musicRevenue, d.ledger);
            Inventory.Instance.Restore(d.itemIds, d.itemCounts);
            var n = NeedsSystem.Instance;
            n.hunger = d.hunger; n.energy = d.energy; n.hygiene = d.hygiene; n.stress = d.stress; n.happiness = d.happiness;
            JobManager.Instance.Restore(jobRegistry.Find(j => j && j.id == d.jobId), d.jobLevel, d.shiftsWorked);
            BillsManager.Instance.Restore(d.overdueRent, d.overdueElectricity);
            if (!string.IsNullOrEmpty(d.characterName))
            {
                var profile = CharacterProfileManager.Instance.Profile;
                profile.playerName = d.characterName;
                profile.genderPresentation = d.genderPresentation;
                profile.hairstyle = d.hairstyle;
                profile.clothes = d.clothes;
                profile.accessory = d.accessory;
                profile.skinTone = new Color(d.skinR, d.skinG, d.skinB);
            }
            if (!string.IsNullOrEmpty(d.musicProjectJson))
                MusicStudio.Instance.Project = MusicProject.FromJson(d.musicProjectJson);
            Notifier.Notify($"Loaded slot {slot}.");
            return true;
        }
    }
}
