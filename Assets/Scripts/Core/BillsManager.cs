using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>Monthly rent and electricity. Every 30 days (day 1, 31, 61...) at 08:00 the bills are due and auto-paid
    /// from bank, then cash. If unaffordable, they become overdue debt that adds stress each day until paid at the
    /// apartment's bill desk.</summary>
    public class BillsManager : MonoBehaviour
    {
        public static BillsManager Instance { get; private set; }

        public float rent = 300f;
        public float electricityBase = 25f;
        [Tooltip("Extra electricity cost if you own a computer.")]
        public float electricityComputer = 15f;

        public float OverdueRent { get; private set; }
        public float OverdueElectricity { get; private set; }
        public float Overdue => OverdueRent + OverdueElectricity;
        public int NextDueDay => ((GameClock.Instance.Day - 1) / 30 + 1) * 30 + 1;

        void Awake() { Instance = this; }
        void Start() { GameClock.Instance.OnDayChanged += OnDay; }
        void OnDestroy() { if (GameClock.Instance) GameClock.Instance.OnDayChanged -= OnDay; }

        float ElectricityAmount()
        {
            float e = electricityBase;
            if (Inventory.Instance && Inventory.Instance.HasEquipment("computer")) e += electricityComputer;
            return e;
        }

        void OnDay(int day)
        {
            if ((day - 1) % 30 == 0 && day > 1)
            {
                Charge(rent, TxCategory.Rent, "Rent", ref OverdueRent);
                Charge(ElectricityAmount(), TxCategory.Bills, "Electricity", ref OverdueElectricity);
            }
            if (Overdue > 0)
            {
                NeedsSystem.Instance.Apply(0, 0, 0, -3, 6);
                Notifier.Notify($"You have overdue bills: €{Overdue:0.00}. Pay them at the desk in your apartment.", 6f);
            }
        }

        void Charge(float amount, TxCategory cat, string name, ref float overdue)
        {
            if (EconomyManager.Instance.AutoPay(amount, cat, name))
                Notifier.Notify($"{name} paid: €{amount:0.00}", 5f);
            else
            {
                overdue += amount;
                Notifier.Notify($"Couldn't pay {name} (€{amount:0.00})!", 6f);
            }
        }

        public void PayOverdue()
        {
            if (OverdueRent > 0 && EconomyManager.Instance.AutoPay(OverdueRent, TxCategory.Rent, "Overdue rent")) OverdueRent = 0;
            if (OverdueElectricity > 0 && EconomyManager.Instance.AutoPay(OverdueElectricity, TxCategory.Bills, "Overdue electricity")) OverdueElectricity = 0;
            Notifier.Notify(Overdue > 0 ? $"Still overdue: €{Overdue:0.00}" : "All bills are paid.");
        }

        public void Restore(float rentOverdue, float elecOverdue) { OverdueRent = rentOverdue; OverdueElectricity = elecOverdue; }
    }
}
