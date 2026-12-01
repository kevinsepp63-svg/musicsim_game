using System;
using System.Collections.Generic;
using UnityEngine;

namespace MusicSim.Core
{
    public enum TxCategory { Salary, Food, Rent, Bills, Equipment, Clothes, Transport, Music, Other }

    [Serializable]
    public class Transaction
    {
        public int day;
        public TxCategory category;
        public float amount;      // + income, - expense
        public string note;
    }

    /// <summary>Cash + bank account, ledger and the statistics shown in the bank app.</summary>
    public class EconomyManager : MonoBehaviour
    {
        public static EconomyManager Instance { get; private set; }

        public float startingCash = 500f;

        public float Cash { get; private set; }
        public float Bank { get; private set; }
        public float TotalIncome { get; private set; }
        public float MusicRevenue { get; private set; }
        public List<Transaction> Ledger = new List<Transaction>();

        public event Action OnChanged;

        void Awake() { Instance = this; Cash = startingCash; }

        public float DailyExpenses(int day) => SumExpenses(t => t.day == day);
        public float MonthlyExpenses(int day) { int m = (day - 1) / 30; return SumExpenses(t => (t.day - 1) / 30 == m); }

        float SumExpenses(Func<Transaction, bool> filter)
        {
            float s = 0;
            foreach (var t in Ledger) if (t.amount < 0 && filter(t)) s -= t.amount;
            return s;
        }

        public void Earn(float amount, TxCategory cat, string note, bool toBank = true)
        {
            if (amount <= 0) return;
            if (toBank) Bank += amount; else Cash += amount;
            TotalIncome += amount;
            if (cat == TxCategory.Music) MusicRevenue += amount;
            Record(amount, cat, note);
        }

        /// <summary>Pay with cash first (card=false) or from bank (card=true). Returns false if funds are insufficient.</summary>
        public bool Spend(float amount, TxCategory cat, string note, bool useCard)
        {
            if (amount <= 0) return true;
            if (useCard)
            {
                if (Bank < amount) { Notifier.Notify("Not enough money in your bank account."); return false; }
                Bank -= amount;
            }
            else
            {
                if (Cash < amount) { Notifier.Notify("Not enough cash. Withdraw from the ATM or pay by card."); return false; }
                Cash -= amount;
            }
            Record(-amount, cat, note);
            return true;
        }

        /// <summary>Automatic payment (rent, bills): bank first, then cash. Returns false if unaffordable.</summary>
        public bool AutoPay(float amount, TxCategory cat, string note)
        {
            if (Bank + Cash < amount) return false;
            float fromBank = Mathf.Min(Bank, amount);
            Bank -= fromBank; Cash -= (amount - fromBank);
            Record(-amount, cat, note);
            return true;
        }

        public bool Deposit(float amount)
        {
            if (amount <= 0 || Cash < amount) return false;
            Cash -= amount; Bank += amount; OnChanged?.Invoke(); return true;
        }

        public bool Withdraw(float amount)
        {
            if (amount <= 0 || Bank < amount) return false;
            Bank -= amount; Cash += amount; OnChanged?.Invoke(); return true;
        }

        void Record(float amount, TxCategory cat, string note)
        {
            Ledger.Add(new Transaction { day = GameClock.Instance ? GameClock.Instance.Day : 1, category = cat, amount = amount, note = note });
            if (Ledger.Count > 500) Ledger.RemoveAt(0);
            OnChanged?.Invoke();
        }

        // ---- save/load ----
        public void Restore(float cash, float bank, float totalIncome, float musicRevenue, List<Transaction> ledger)
        {
            Cash = cash; Bank = bank; TotalIncome = totalIncome; MusicRevenue = musicRevenue;
            Ledger = ledger ?? new List<Transaction>();
            OnChanged?.Invoke();
        }
    }
}
