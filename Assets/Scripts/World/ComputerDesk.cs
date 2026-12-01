using System.Collections.Generic;
using MusicSim.Core;
using MusicSim.UI;
using UnityEngine;

namespace MusicSim.World
{
    public class ComputerDesk : Interactable
    {
        [Tooltip("The visible computer model; enabled only after purchase.")]
        public GameObject computerModel;

        void Update()
        {
            if (computerModel && Inventory.Instance)
            {
                bool owned = Inventory.Instance.HasEquipment("computer");
                if (computerModel.activeSelf != owned) computerModel.SetActive(owned);
            }
        }

        public override string GetPrompt() => Inventory.Instance.HasEquipment("computer") ? "Use computer" : "Empty desk (you need a computer)";

        public override void Interact()
        {
            if (!Inventory.Instance.HasEquipment("computer")) { Notifier.Notify("You don't own a computer yet. Buy one at the electronics store."); return; }
            GameUI.Instance.OpenWindow("Beat Maker", DrawMusicApp);
        }

        void DrawMusicApp(Rect body)
        {
            var studio = MusicStudio.Instance;
            var project = studio.Project;
            GUILayout.BeginHorizontal();
            if (GUILayout.Button(studio.Playing ? "Stop" : "Play", GUILayout.Width(80))) studio.Playing = !studio.Playing;
            if (GUILayout.Button("Load", GUILayout.Width(70))) studio.LoadProject();
            if (GUILayout.Button("Save", GUILayout.Width(70))) { studio.SaveProject(); Notifier.Notify("Project saved."); }
            GUILayout.EndHorizontal();

            GUILayout.BeginHorizontal();
            GUILayout.Label("Project", GUILayout.Width(55));
            project.title = GUILayout.TextField(project.title, GUILayout.Width(180));
            GUILayout.Label("Tempo", GUILayout.Width(45));
            string tempo = GUILayout.TextField(project.tempo.ToString("0"), GUILayout.Width(55));
            if (float.TryParse(tempo, out float parsed)) project.tempo = Mathf.Clamp(parsed, 40f, 200f);
            GUILayout.EndHorizontal();

            DrawDrumRow("Kick", project.drums.kick);
            DrawDrumRow("Snare", project.drums.snare);
            DrawDrumRow("Hi-Hat", project.drums.hihat);
            DrawDrumRow("Clap", project.drums.clap);

            GUILayout.Label($"Beat quality: {project.Quality * 100:0}%");
            if (GUILayout.Button("Add bass note")) project.notes.Add(new MidiNote
            {
                startStep = studio.CurrentStep,
                length = 2,
                midiPitch = 36,
                instrument = "Bass"
            });
        }

        void DrawDrumRow(string name, bool[] steps)
        {
            GUILayout.BeginHorizontal();
            GUILayout.Label(name, GUILayout.Width(55));
            for (int i = 0; i < steps.Length; i++)
                steps[i] = GUILayout.Toggle(steps[i], "", GUILayout.Width(24));
            GUILayout.EndHorizontal();
        }
    }
}
