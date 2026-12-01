#if UNITY_EDITOR
using System.Collections.Generic;
using System.IO;
using MusicSim.Core;
using MusicSim.Player;
using MusicSim.UI;
using MusicSim.World;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace MusicSim.EditorTools
{
    /// <summary>
    /// Menu: MusicSim > Build Prototype Scene.
    /// Creates all ScriptableObject data (items, jobs) and a small playable street (apartment, supermarket,
    /// electronics store, warehouse) from primitives, wires every reference, saves Assets/Scenes/Prototype.unity.
    /// Safe to run again: it rebuilds the scene and re-uses existing data assets.
    /// </summary>
    public static class PrototypeBuilder
    {
        const string DataDir = "Assets/Data";
        const string MatDir = "Assets/Materials";

        // ------------------------------------------------------------------ entry
        [MenuItem("MusicSim/Build Prototype Scene")]
        public static void Build()
        {
            EnsureFolder("Assets/Scenes"); EnsureFolder(DataDir); EnsureFolder(DataDir + "/Items"); EnsureFolder(DataDir + "/Jobs"); EnsureFolder(MatDir);

            // ---- data
            var bread = Item("bread", "Bread loaf", 1.5f, ItemCategory.Food, "Cheap and filling.", true, hunger: 22, happiness: 1);
            var pasta = Item("pasta", "Pasta & sauce", 3.2f, ItemCategory.Food, "A proper cooked meal.", true, hunger: 40, happiness: 2);
            var meal = Item("readymeal", "Ready meal", 5.5f, ItemCategory.Food, "Microwave dinner. Tasty.", true, hunger: 55, happiness: 5);
            var noodles = Item("noodles", "Instant noodles", 0.9f, ItemCategory.Food, "Survival food.", true, hunger: 25, happiness: -1);
            var drink = Item("energydrink", "Energy drink", 2.0f, ItemCategory.Food, "Quick energy, makes you jittery.", true, hunger: 2, energy: 20, stress: 3);
            var fruit = Item("fruit", "Fruit bag", 2.8f, ItemCategory.Food, "Healthy and refreshing.", true, hunger: 18, energy: 6, happiness: 3, stress: -2);
            var pc = Item("usedpc", "Used desktop PC", 420f, ItemCategory.Equipment, "Old but works. Good enough for a first computer.", false, equip: "computer");
            var laptop = Item("laptop", "Budget laptop", 650f, ItemCategory.Equipment, "New, quiet and portable.", false, equip: "computer");
            var phones = Item("headphones", "Basic headphones", 35f, ItemCategory.Equipment, "For listening closely. (Used by the music app later.)", false, equip: "headphones");

            var warehouse = Job("warehouse", "Warehouse worker", "Move crates around the warehouse.", 10.5f, 8, 6, 8, "Move crate");
            var cleaner = Job("cleaner", "Cleaner", "Evening cleaning shift. Lower pay, shorter hours.", 9.5f, 17, 4, 6, "Clean floor");

            AssetDatabase.SaveAssets();

            // ---- scene
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.42f, 0.44f, 0.5f);

            var sunGO = new GameObject("Sun");
            var sun = sunGO.AddComponent<Light>(); sun.type = LightType.Directional; sun.intensity = 1.1f; sun.shadows = LightShadows.Soft;

            // ground & street
            Box("Ground", new Vector3(30, -0.5f, 5), new Vector3(170, 1f, 90), new Color(0.35f, 0.5f, 0.3f));
            Box("Street", new Vector3(30, 0.01f, 13), new Vector3(150, 0.04f, 8), new Color(0.2f, 0.2f, 0.22f));
            Box("Sidewalk", new Vector3(30, 0.02f, 7.5f), new Vector3(150, 0.06f, 3), new Color(0.6f, 0.6f, 0.6f));

            // ---- Managers
            var mgr = new GameObject("Managers");
            var clock = mgr.AddComponent<GameClock>(); clock.sun = sun;
            mgr.AddComponent<EconomyManager>();
            mgr.AddComponent<NeedsSystem>();
            mgr.AddComponent<CharacterProfileManager>();
            mgr.AddComponent<MusicStudio>();
            var inv = mgr.AddComponent<Inventory>();
            inv.registry = new List<ItemData> { bread, pasta, meal, noodles, drink, fruit, pc, laptop, phones };
            mgr.AddComponent<JobManager>();
            mgr.AddComponent<BillsManager>();
            var save = mgr.AddComponent<SaveSystem>();
            save.jobRegistry = new List<JobData> { warehouse, cleaner };
            mgr.AddComponent<GameUI>();

            // ---- Player + camera
            var player = new GameObject("Player") { tag = "Player" };
            player.transform.position = new Vector3(0, 0.1f, 1.2f);
            var cc = player.AddComponent<CharacterController>(); cc.height = 1.9f; cc.radius = 0.35f; cc.center = new Vector3(0, 0.95f, 0); cc.stepOffset = 0.25f;
            var body = GameObject.CreatePrimitive(PrimitiveType.Capsule); body.name = "Body";
            Object.DestroyImmediate(body.GetComponent<Collider>());
            body.transform.SetParent(player.transform, false); body.transform.localPosition = new Vector3(0, 0.95f, 0); body.transform.localScale = new Vector3(0.7f, 0.95f, 0.7f);
            body.GetComponent<Renderer>().sharedMaterial = Mat(new Color(0.9f, 0.55f, 0.2f));
            var nose = GameObject.CreatePrimitive(PrimitiveType.Cube); nose.name = "FacingMarker";
            Object.DestroyImmediate(nose.GetComponent<Collider>());
            nose.transform.SetParent(player.transform, false); nose.transform.localPosition = new Vector3(0, 1.45f, 0.3f); nose.transform.localScale = new Vector3(0.2f, 0.12f, 0.2f);
            nose.GetComponent<Renderer>().sharedMaterial = Mat(Color.white);

            var camGO = new GameObject("Main Camera") { tag = "MainCamera" };
            camGO.AddComponent<Camera>(); camGO.AddComponent<AudioListener>();
            var rig = camGO.AddComponent<CameraRig>(); rig.target = player.transform;
            var tpc = player.AddComponent<ThirdPersonController>(); tpc.cameraTransform = camGO.transform;
            player.AddComponent<PlayerInteractor>();
            save.player = player.transform;

            // ---- Apartment (door on +z)
            var apt = Room("Apartment", new Vector3(0, 0, 0), new Vector3(8, 3, 6), 0, new Color(0.85f, 0.82f, 0.75f), "YOUR APARTMENT");
            var bed = Box("Bed", new Vector3(-2.6f, 0.35f, -1.8f), new Vector3(1.6f, 0.5f, 2.2f), new Color(0.3f, 0.4f, 0.8f), apt); bed.AddComponent<Bed>().interactDistance = 2f;
            var shower = Box("Shower", new Vector3(3.1f, 1f, -2.3f), new Vector3(1.2f, 2f, 1.2f), new Color(0.7f, 0.9f, 0.95f), apt); shower.AddComponent<Shower>();
            var fridge = Box("Fridge", new Vector3(3.3f, 0.9f, 0.5f), new Vector3(0.8f, 1.8f, 0.8f), new Color(0.9f, 0.9f, 0.9f), apt); fridge.AddComponent<Fridge>();
            var desk = Box("Desk", new Vector3(-2.8f, 0.4f, 1.2f), new Vector3(1.6f, 0.8f, 0.8f), new Color(0.5f, 0.35f, 0.2f), apt);
            var pcModel = Box("ComputerModel", new Vector3(-2.8f, 1.0f, 1.2f), new Vector3(0.7f, 0.4f, 0.1f), new Color(0.1f, 0.1f, 0.12f), apt, false);
            pcModel.SetActive(false);
            var cd = desk.AddComponent<ComputerDesk>(); cd.computerModel = pcModel;
            var mail = Box("BillDesk", new Vector3(0.2f, 0.5f, -2.6f), new Vector3(1f, 1f, 0.4f), new Color(0.8f, 0.7f, 0.3f), apt); mail.AddComponent<BillDesk>();
            var atm = Box("ATM", new Vector3(3.8f, 1f, 3.6f), new Vector3(0.8f, 2f, 0.6f), new Color(0.15f, 0.3f, 0.6f)); atm.AddComponent<ATM>().interactDistance = 2.2f;

            // ---- Supermarket (x=20)
            var sm = Room("Supermarket", new Vector3(20, 0, 0), new Vector3(12, 3, 10), 0, new Color(0.9f, 0.95f, 0.9f), "SUPERMARKET");
            for (int i = 0; i < 3; i++) Box("Shelf" + i, new Vector3(20 - 3 + i * 3, 0.9f, -1.5f), new Vector3(0.6f, 1.8f, 4f), new Color(0.55f, 0.55f, 0.6f), sm);
            var smCounter = Box("Checkout", new Vector3(24f, 0.55f, 2.5f), new Vector3(2.4f, 1.1f, 0.9f), new Color(0.2f, 0.6f, 0.35f), sm);
            var shop = smCounter.AddComponent<ShopCounter>();
            shop.shopName = "Supermarket"; shop.opensAt = 7; shop.closesAt = 22;
            shop.stock = new List<ItemData> { bread, noodles, pasta, meal, fruit, drink };

            // ---- Electronics store (x=40)
            var es = Room("ElectronicsStore", new Vector3(40, 0, 0), new Vector3(10, 3, 8), 0, new Color(0.85f, 0.88f, 0.95f), "ELECTRONICS");
            var esCounter = Box("Counter", new Vector3(40f, 0.55f, -0.5f), new Vector3(3f, 1.1f, 0.9f), new Color(0.2f, 0.3f, 0.7f), es);
            var eShop = esCounter.AddComponent<ShopCounter>();
            eShop.shopName = "Electronics store"; eShop.opensAt = 10; eShop.closesAt = 20;
            eShop.stock = new List<ItemData> { pc, laptop, phones };

            // ---- Warehouse workplace (x=60)
            var wh = Room("Warehouse", new Vector3(60, 0, 0), new Vector3(14, 3, 10), 0, new Color(0.7f, 0.7f, 0.65f), "WAREHOUSE (JOBS)");
            var whDesk = Box("StaffDesk", new Vector3(55.5f, 0.55f, 3f), new Vector3(2f, 1.1f, 0.9f), new Color(0.8f, 0.5f, 0.1f), wh);
            var d = whDesk.AddComponent<WorkplaceDesk>(); d.workplaceName = "City Warehouse"; d.jobsOffered = new List<JobData> { warehouse, cleaner };
            Vector3[] stations = { new Vector3(58, 0.5f, -2.5f), new Vector3(61, 0.5f, -2.5f), new Vector3(58, 0.5f, 0.5f), new Vector3(61, 0.5f, 0.5f), new Vector3(64, 0.5f, -1f) };
            for (int i = 0; i < stations.Length; i++)
            {
                var s = Box("WorkStation" + i, stations[i], new Vector3(1.2f, 1f, 1.2f), new Color(0.6f, 0.4f, 0.2f), wh);
                s.AddComponent<WorkStation>();
            }

            // interior lights so rooms are visible at night
            AddRoomLight(new Vector3(0, 2.5f, 0)); AddRoomLight(new Vector3(20, 2.5f, 0)); AddRoomLight(new Vector3(40, 2.5f, 0)); AddRoomLight(new Vector3(60, 2.5f, 0));

            EditorSceneManager.MarkSceneDirty(scene);
            const string path = "Assets/Scenes/Prototype.unity";
            EditorSceneManager.SaveScene(scene, path);
            var list = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            if (!list.Exists(s => s.path == path)) { list.Add(new EditorBuildSettingsScene(path, true)); EditorBuildSettings.scenes = list.ToArray(); }
            AssetDatabase.SaveAssets();
            Debug.Log("[MusicSim] Prototype scene built: " + path + ". Press Play.");
        }

        // ------------------------------------------------------------------ data helpers
        static ItemData Item(string id, string name, float price, ItemCategory cat, string desc, bool consumable,
            float hunger = 0, float energy = 0, float hygiene = 0, float happiness = 0, float stress = 0, string equip = "")
        {
            string path = $"{DataDir}/Items/{id}.asset";
            var it = AssetDatabase.LoadAssetAtPath<ItemData>(path);
            bool isNew = !it;
            if (isNew) it = ScriptableObject.CreateInstance<ItemData>();
            it.id = id; it.displayName = name; it.price = price; it.category = cat; it.description = desc; it.consumable = consumable;
            it.hunger = hunger; it.energy = energy; it.hygiene = hygiene; it.happiness = happiness; it.stress = stress; it.equipmentKey = equip;
            if (isNew) AssetDatabase.CreateAsset(it, path); else EditorUtility.SetDirty(it);
            return it;
        }

        static JobData Job(string id, string title, string desc, float wage, int start, int length, int tasks, string taskName)
        {
            string path = $"{DataDir}/Jobs/{id}.asset";
            var j = AssetDatabase.LoadAssetAtPath<JobData>(path);
            bool isNew = !j;
            if (isNew) j = ScriptableObject.CreateInstance<JobData>();
            j.id = id; j.title = title; j.description = desc; j.hourlyWage = wage; j.shiftStartHour = start; j.shiftLengthHours = length; j.tasksPerShift = tasks; j.taskName = taskName;
            if (isNew) AssetDatabase.CreateAsset(j, path); else EditorUtility.SetDirty(j);
            return j;
        }

        // ------------------------------------------------------------------ geometry helpers
        static void EnsureFolder(string path)
        {
            if (AssetDatabase.IsValidFolder(path)) return;
            string parent = Path.GetDirectoryName(path).Replace('\\', '/');
            EnsureFolder(parent);
            AssetDatabase.CreateFolder(parent, Path.GetFileName(path));
        }

        static Material Mat(Color c)
        {
            string path = $"{MatDir}/Mat_{ColorUtility.ToHtmlStringRGB(c)}.mat";
            var m = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m) return m;
            var sh = Shader.Find("Universal Render Pipeline/Lit");
            if (sh == null) sh = Shader.Find("Standard");
            m = new Material(sh);
            if (m.HasProperty("_BaseColor")) m.SetColor("_BaseColor", c);
            if (m.HasProperty("_Color")) m.SetColor("_Color", c);
            AssetDatabase.CreateAsset(m, path);
            return m;
        }

        /// <summary>World-space box. If parent is given the object is parented but keeps its world position.</summary>
        static GameObject Box(string name, Vector3 worldPos, Vector3 size, Color color, GameObject parent = null, bool collider = true)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Cube);
            go.name = name;
            if (parent) go.transform.SetParent(parent.transform, true);
            go.transform.position = worldPos;
            go.transform.localScale = size;
            go.GetComponent<Renderer>().sharedMaterial = Mat(color);
            if (!collider) Object.DestroyImmediate(go.GetComponent<Collider>());
            return go;
        }

        /// <summary>
        /// Hollow room with one door. doorSide: 0=+z, 1=-z, 2=+x, 3=-x. All parts are world-space boxes parented to the room root.
        /// </summary>
        static GameObject Room(string name, Vector3 center, Vector3 size, int doorSide, Color color, string sign)
        {
            var root = new GameObject(name);
            root.transform.position = center;
            float t = 0.2f, w = size.x, h = size.y, dep = size.z, doorW = 1.8f, doorH = 2.4f;

            Box(name + "_Floor", center + new Vector3(0, 0, 0), new Vector3(w, 0.1f, dep), color * 0.8f, root);
            Box(name + "_Ceiling", center + new Vector3(0, h + 0.1f, 0), new Vector3(w + t, 0.2f, dep + t), color * 0.9f, root);

            for (int side = 0; side < 4; side++)
            {
                bool alongX = side < 2;               // walls on +z/-z run along x
                float length = alongX ? w : dep;
                Vector3 pos = side switch
                {
                    0 => new Vector3(0, h / 2, dep / 2),
                    1 => new Vector3(0, h / 2, -dep / 2),
                    2 => new Vector3(w / 2, h / 2, 0),
                    _ => new Vector3(-w / 2, h / 2, 0)
                };

                if (side != doorSide)
                {
                    Box($"{name}_Wall{side}", center + pos, alongX ? new Vector3(length + t, h, t) : new Vector3(t, h, length + t), color, root);
                    continue;
                }

                float seg = (length - doorW) / 2f;
                float off = doorW / 2f + seg / 2f;
                Vector3 axis = alongX ? Vector3.right : Vector3.forward;
                Vector3 thick(float len, float hh) => alongX ? new Vector3(len, hh, t) : new Vector3(t, hh, len);
                Box($"{name}_WallA{side}", center + pos + axis * off, thick(seg, h), color, root);
                Box($"{name}_WallB{side}", center + pos - axis * off, thick(seg, h), color, root);
                Box($"{name}_Lintel{side}", center + new Vector3(pos.x, (doorH + h) / 2f, pos.z), thick(doorW, h - doorH), color, root);

                // sign above the door, readable from outside
                Vector3 outward = side switch { 0 => Vector3.forward, 1 => Vector3.back, 2 => Vector3.right, _ => Vector3.left };
                float yaw = side switch { 0 => 180f, 1 => 0f, 2 => -90f, _ => 90f };
                var sg = new GameObject(name + "_Sign");
                sg.transform.SetParent(root.transform, true);
                sg.transform.position = center + new Vector3(pos.x, h + 0.9f, pos.z) + outward * 0.3f;
                sg.transform.rotation = Quaternion.Euler(0, yaw, 0);
                var tm = sg.AddComponent<TextMesh>();
                tm.text = sign; tm.fontSize = 64; tm.characterSize = 0.12f; tm.anchor = TextAnchor.MiddleCenter; tm.alignment = TextAlignment.Center; tm.color = Color.white;
            }
            return root;
        }

        static void AddRoomLight(Vector3 pos)
        {
            var go = new GameObject("RoomLight"); go.transform.position = pos;
            var l = go.AddComponent<Light>(); l.type = LightType.Point; l.range = 14f; l.intensity = 1.2f; l.shadows = LightShadows.None;
        }
    }
}
#endif
