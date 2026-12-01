using UnityEngine;

namespace MusicSim.World
{
    /// <summary>Base class for anything the player can use with E. Needs a Collider on the same object.</summary>
    [RequireComponent(typeof(Collider))]
    public abstract class Interactable : MonoBehaviour
    {
        public string prompt = "Use";
        public float interactDistance = 2.5f;

        /// <summary>Text shown in the HUD. Override for dynamic prompts.</summary>
        public virtual string GetPrompt() => prompt;
        public abstract void Interact();
    }
}
