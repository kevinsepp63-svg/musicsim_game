using System;
using System.Collections.Generic;
using UnityEngine;

namespace MusicSim.Core
{
    /// <summary>Tiny global message feed shown by the HUD.</summary>
    public static class Notifier
    {
        public class Msg { public string text; public float expires; }
        public static readonly List<Msg> Messages = new List<Msg>();

        public static void Notify(string text, float seconds = 4f)
        {
            Messages.Add(new Msg { text = text, expires = Time.unscaledTime + seconds });
            if (Messages.Count > 6) Messages.RemoveAt(0);
            Debug.Log("[Game] " + text);
        }

        public static void Prune() => Messages.RemoveAll(m => m.expires < Time.unscaledTime);
    }
}
