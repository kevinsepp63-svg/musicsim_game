using MusicSim.World;
using UnityEngine;

namespace MusicSim.Player
{
    /// <summary>Finds the closest Interactable in front of the player and triggers it with E.</summary>
    public class PlayerInteractor : MonoBehaviour
    {
        public static PlayerInteractor Instance { get; private set; }
        public Interactable Current { get; private set; }
        public float searchRadius = 3f;
        public float minDot = 0.2f;

        readonly Collider[] buffer = new Collider[32];

        void Awake() { Instance = this; }

        void Update()
        {
            Current = null;
            if (ThirdPersonController.InputLocked) return;

            int n = Physics.OverlapSphereNonAlloc(transform.position + Vector3.up, searchRadius, buffer, ~0, QueryTriggerInteraction.Collide);
            float best = float.MaxValue;
            for (int i = 0; i < n; i++)
            {
                var it = buffer[i].GetComponentInParent<Interactable>();
                if (!it || !it.enabled) continue;
                Vector3 to = buffer[i].ClosestPoint(transform.position + Vector3.up) - transform.position;
                float d = to.magnitude;
                if (d > it.interactDistance) continue;
                if (d > 0.8f && Vector3.Dot(transform.forward, to.normalized) < minDot) continue; // roughly facing it
                if (d < best) { best = d; Current = it; }
            }

            if (Current && Input.GetKeyDown(KeyCode.E)) Current.Interact();
        }
    }
}
