using UnityEngine;

namespace MusicSim.Core
{
    [CreateAssetMenu(menuName = "MusicSim/Job", fileName = "NewJob")]
    public class JobData : ScriptableObject
    {
        public string id;
        public string title = "Supermarket employee";
        [TextArea] public string description;
        public float hourlyWage = 11f;
        [Range(0, 23)] public int shiftStartHour = 9;
        [Range(1, 12)] public int shiftLengthHours = 6;
        [Tooltip("How many task actions must be completed for a full-pay shift.")]
        public int tasksPerShift = 8;
        [Tooltip("Label shown on the task stations, e.g. 'Stock shelf'.")]
        public string taskName = "Stock shelf";
        [Tooltip("Minimum number of days worked before a raise.")]
        public int shiftsPerPromotion = 10;
        [Tooltip("Wage multiplier per promotion level.")]
        public float promotionRaise = 0.15f;
    }
}
