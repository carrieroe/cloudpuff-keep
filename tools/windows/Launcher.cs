// Cloudpuff Keep for Windows.
// The game files are stored inside this .exe. It unpacks them to the user's local
// app folder and opens them in a plain app window (Edge, or Chrome if Edge is missing).
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Cloudpuff Keep")]
[assembly: AssemblyProduct("Cloudpuff Keep")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

static class Launcher
{
    [STAThread]
    static void Main()
    {
        try
        {
            string home = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CloudpuffKeep");
            string game = Path.Combine(home, "game");
            Unpack(game);

            string page = Path.Combine(game, "index.html");
            string browser = Find("msedge.exe", @"Microsoft\Edge\Application") ?? Find("chrome.exe", @"Google\Chrome\Application");
            if (browser == null) { Process.Start(page); return; }

            // A profile of its own keeps the best score and stays apart from the player's normal browsing.
            // The game never needs the internet, so web traffic is sent to a dead local address.
            string args = "--app=\"" + new Uri(page).AbsoluteUri + "\""
                + " --user-data-dir=\"" + Path.Combine(home, "profile") + "\""
                + " --window-size=1280,760 --no-first-run --no-default-browser-check"
                + " --disable-sync --disable-extensions --disable-background-networking --proxy-server=127.0.0.1:9 --autoplay-policy=no-user-gesture-required";
            // If the game was closed a moment ago, the closing browser can swallow the new launch. Try again if so.
            for (int i = 0; i < 5; i++)
                if (Opened(Process.Start(new ProcessStartInfo(browser, args) { UseShellExecute = false }))) return;
        }
        catch (Exception e)
        {
            MessageBox.Show("Cloudpuff Keep could not start.\n\n" + e.Message, "Cloudpuff Keep", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    static bool Opened(Process p)
    {
        // Once the game's own window has been seen the launch worked, even if the player closes it right away.
        for (int i = 0; i < 25; i++)
        {
            if (p.WaitForExit(100)) break;
            p.Refresh();
            try { if (p.MainWindowHandle != IntPtr.Zero) return true; } catch (InvalidOperationException) { break; }
        }
        if (!p.HasExited) return true;

        // It handed over to a browser that was already running. Check that one really has the game open.
        Thread.Sleep(300);
        foreach (string name in new[] { "msedge", "chrome" })
            foreach (Process other in Process.GetProcessesByName(name))
                try { if (other.MainWindowTitle == "Cloudpuff Keep") return true; } catch (InvalidOperationException) { }
        return false;
    }

    static void Unpack(string folder)
    {
        Assembly me = Assembly.GetExecutingAssembly();
        foreach (string name in me.GetManifestResourceNames())
        {
            if (!name.StartsWith("game/")) continue;
            string path = Path.Combine(folder, name.Substring(5).Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            using (Stream from = me.GetManifestResourceStream(name))
            using (FileStream to = File.Create(path)) from.CopyTo(to);
        }
    }

    static string Find(string exe, string folder)
    {
        foreach (RegistryKey root in new[] { Registry.LocalMachine, Registry.CurrentUser })
            using (RegistryKey key = root.OpenSubKey(@"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe))
            {
                string path = key == null ? null : key.GetValue(null) as string;
                if (path != null && File.Exists(path.Trim('"'))) return path.Trim('"');
            }
        foreach (string v in new[] { "ProgramFiles(x86)", "ProgramW6432", "ProgramFiles", "LocalAppData" })
        {
            string root = Environment.GetEnvironmentVariable(v);
            if (root != null && File.Exists(Path.Combine(root, folder, exe))) return Path.Combine(root, folder, exe);
        }
        return null;
    }
}
