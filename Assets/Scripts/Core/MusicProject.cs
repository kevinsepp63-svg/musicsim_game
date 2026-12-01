using System;
using System.Collections.Generic;
using UnityEngine;

namespace MusicSim.Core
{
    [Serializable]
    public class DrumSteps
    {
        public bool[] kick = new bool[16];
        public bool[] snare = new bool[16];
        public bool[] hihat = new bool[16];
        public bool[] clap = new bool[16];
    }

    [Serializable]
    public class MidiNote
    {
        public int startStep;
        public int length = 2;
        public int midiPitch = 48;
        public string instrument = "Bass";
    }

    [Serializable]
    public class MusicProject
    {
        public string title = "Untitled beat";
        public string genre = "Hip-Hop";
        public float tempo = 120f;
        public DrumSteps drums = new DrumSteps();
        public List<MidiNote> notes = new List<MidiNote>();

        public float Quality
        {
            get
            {
                int used = 0;
                if (drums != null)
                {
                    foreach (var step in drums.kick) if (step) used++;
                    foreach (var step in drums.snare) if (step) used++;
                    foreach (var step in drums.hihat) if (step) used++;
                    foreach (var step in drums.clap) if (step) used++;
                }
                used += notes.Count;
                return Mathf.Clamp01(0.15f + used / 70f);
            }
        }

        public string ToJson() => JsonUtility.ToJson(this);
        public static MusicProject FromJson(string json)
        {
            if (string.IsNullOrEmpty(json)) return new MusicProject();
            try { return JsonUtility.FromJson<MusicProject>(json) ?? new MusicProject(); }
            catch { return new MusicProject(); }
        }
    }

    [RequireComponent(typeof(AudioSource))]
    public class MusicStudio : MonoBehaviour
    {
        public static MusicStudio Instance { get; private set; }
        public MusicProject Project = new MusicProject();
        public bool Playing;
        public int CurrentStep { get; private set; }

        float stepTimer;
        float phaseKick, phaseSnare, phaseHat, phaseBass;
        float bassPhase;
        float bassFrequency = 110f;

        void Awake() { Instance = this; }

        void Update()
        {
            if (!Playing) return;
            stepTimer -= Time.deltaTime;
            if (stepTimer <= 0)
            {
                stepTimer += 60f / Mathf.Max(40f, Project.tempo) / 4f;
                TriggerStep(CurrentStep);
                CurrentStep = (CurrentStep + 1) % 16;
            }
        }

        public void SaveProject() =>
            PlayerPrefs.SetString("MusicSim.MusicProject", Project.ToJson());

        public void LoadProject()
        {
            Project = MusicProject.FromJson(PlayerPrefs.GetString("MusicSim.MusicProject", ""));
            Notifier.Notify("Music project loaded.");
        }

        void TriggerStep(int step)
        {
            if (Project.drums != null)
            {
                if (Project.drums.kick[step]) phaseKick = 1f;
                if (Project.drums.snare[step]) phaseSnare = 1f;
                if (Project.drums.hihat[step]) phaseHat = 1f;
                if (Project.drums.clap[step]) phaseSnare = 1f;
            }
            foreach (var note in Project.notes)
            {
                if (note.startStep == step)
                {
                    phaseBass = 1f;
                    bassFrequency = 440f * Mathf.Pow(2f, (note.midiPitch - 69) / 12f);
                }
            }
        }

        void OnAudioFilterRead(float[] data, int channels)
        {
            if (!Playing) return;
            float tempoScale = Mathf.Clamp(Project.tempo / 120f, 0.5f, 2f);
            for (int i = 0; i < data.Length; i += channels)
            {
                float kick = 0f, snare = 0f, hat = 0f, bass = 0f;
                if (phaseKick > 0.001f)
                {
                    phaseKick *= 0.992f;
                    kick = Mathf.Sin(phaseKick * Mathf.PI * 24f / tempoScale) * phaseKick;
                }
                if (phaseSnare > 0.001f)
                {
                    phaseSnare *= 0.985f;
                    snare = (UnityEngine.Random.value * 2f - 1f) * phaseSnare * 0.35f;
                }
                if (phaseHat > 0.001f)
                {
                    phaseHat *= 0.94f;
                    hat = (UnityEngine.Random.value * 2f - 1f) * phaseHat * 0.18f;
                }
                if (phaseBass > 0.001f)
                {
                    phaseBass *= 0.9994f;
                    bassPhase += bassFrequency * 2f * Mathf.PI / Mathf.Max(1, AudioSettings.outputSampleRate);
                    bass = Mathf.Sin(bassPhase) * phaseBass * 0.22f;
                }
                float value = Mathf.Clamp(kick * 0.65f + snare + hat + bass, -1f, 1f);
                for (int c = 0; c < channels; c++) data[i + c] += value;
            }
        }
    }
}
