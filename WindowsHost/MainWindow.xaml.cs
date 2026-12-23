using Microsoft.Web.WebView2.Core;
using System.IO;
using System.Text.Json;
using System.Windows;

namespace PartyPrint.Windows;

public partial class MainWindow : Window
{
    private static readonly Uri Home = new("https://partyprint.local/prototype/index.html");
    private static readonly HashSet<string> Templates = new(StringComparer.Ordinal)
    { "/print/classic-card.html", "/print/mission-pack.html", "/print/certificate.html", "/print/vaganten-urkunde.html", "/print/bingo.html", "/print/orakel.html" };
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private readonly Dictionary<string, object> _completed = new(StringComparer.Ordinal);
    private readonly Queue<string> _recent = new();
    private bool _printing;
    private string? _activeRequestId;
    private string? _selectedPrinter;
    private CoreWebView2Environment? _env;
    private Window? _tv;

    public MainWindow()
    {
        InitializeComponent();
        if (typeof(MainWindow).Assembly.GetName().Version is { } version) Title = $"PartyPrint {version.ToString(3)}";
        // Nie höher oder breiter als der Platz über der Taskleiste; sonst verschwindet die untere Knopfreihe.
        var work = SystemParameters.WorkArea;
        Width = Math.Min(Width, work.Width);
        Height = Math.Min(Height, work.Height);
        Left = work.Left + (work.Width - Width) / 2;
        Top = work.Top + (work.Height - Height) / 2;
        Loaded += async (_, _) => await InitializeAsync();
        Closed += (_, _) => _tv?.Close();
    }

    private async Task InitializeAsync()
    {
        try
        {
            var root = AppContext.BaseDirectory;
            if (!File.Exists(Path.Combine(root, "prototype", "index.html")))
                throw new InvalidOperationException("Die mitgelieferten PartyPrint-HTML-Dateien fehlen.");
            string data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "PartyPrint", "WebView2");
            // Töne im Fernseher-Fenster ohne vorherigen Klick erlauben (Countdown, Börsenalarm).
            var options = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required");
            var env = await CoreWebView2Environment.CreateAsync(null, data, options);
            _env = env;
            await AppView.EnsureCoreWebView2Async(env);
            await PrintView.EnsureCoreWebView2Async(env);
            Configure(AppView.CoreWebView2, root, false);
            Configure(PrintView.CoreWebView2, root, true);
            AppView.CoreWebView2.WebMessageReceived += ReceiveMessage;
            AppView.CoreWebView2.Navigate(Home.AbsoluteUri);
        }
        catch (Exception ex)
        {
            StartupErrorText.Text = "PartyPrint konnte nicht starten. Prüfe, ob die Microsoft Edge WebView2 Runtime installiert ist und die HTML-Dateien vorhanden sind.\n\n" + ex.Message;
            StartupError.Visibility = Visibility.Visible;
            AppView.Visibility = Visibility.Hidden;
        }
    }
    private static bool IsLocal(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var u) &&
        u.Scheme == "https" && u.Host.Equals(Home.Host, StringComparison.OrdinalIgnoreCase) &&
        u.IsDefaultPort && string.IsNullOrEmpty(u.UserInfo);
    private static bool IsUiSource(string value) => IsLocal(value) &&
        new Uri(value).AbsolutePath == Home.AbsolutePath;
    private static Uri? ValidateTemplate(string value)
    {
        if (value.Length > 250_000 || !Uri.TryCreate(Home, value, out var u) ||
            !IsLocal(u.AbsoluteUri) || !Templates.Contains(u.AbsolutePath) || !string.IsNullOrEmpty(u.Fragment))
            return null;
        return u;
    }

    private static void Configure(CoreWebView2 web, string root, bool printOnly)
    {
        web.SetVirtualHostNameToFolderMapping(Home.Host, root, CoreWebView2HostResourceAccessKind.DenyCors);
        web.Settings.IsWebMessageEnabled = !printOnly;
        web.Settings.AreHostObjectsAllowed = false;
        web.Settings.AreDevToolsEnabled = false;
        web.Settings.AreDefaultContextMenusEnabled = false;
        web.NavigationStarting += (_, e) =>
        {
            bool allowed = e.Uri == "about:blank" || (printOnly
                ? ValidateTemplate(e.Uri) is not null : IsUiSource(e.Uri));
            if (!allowed) e.Cancel = true;
        };
        web.FrameNavigationStarting += (_, e) =>
        { if (e.Uri != "about:blank" && ValidateTemplate(e.Uri) is null) e.Cancel = true; };
        web.NewWindowRequested += (_, e) => { e.Handled = true; };
        web.DownloadStarting += (_, e) => { e.Cancel = true; };
        web.PermissionRequested += (_, e) => { e.State = CoreWebView2PermissionState.Deny; };
        web.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
        web.WebResourceRequested += (_, e) =>
        {
            // No remote resources or file:// access; embedded data/blob resources are permitted.
            var url = e.Request.Uri;
            bool allowed = false;
            if (IsLocal(url))
            {
                string path = new Uri(url).AbsolutePath;
                allowed = path.StartsWith("/prototype/", StringComparison.Ordinal) || path.StartsWith("/print/", StringComparison.Ordinal);
            }
            if (!allowed && !url.StartsWith("data:", StringComparison.Ordinal) &&
                !url.StartsWith("blob:https://partyprint.local/", StringComparison.Ordinal))
                e.Response = web.Environment.CreateWebResourceResponse(new MemoryStream(), 403, "Blocked", "");
        };
    }

    private void Reply(object payload)
    {
        if (IsUiSource(AppView.Source?.AbsoluteUri ?? ""))
            AppView.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(payload, JsonOptions));
    }
    private static string? Value(JsonElement obj, string name) =>
        obj.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;
    private static object PrintResult(string requestId, bool ok, string status, string message) =>
        new { type = "printResult", requestId, ok, status, message };

    // Zweites Fenster nur mit der Börse, zum Rüberziehen auf den Fernseher. Es teilt den Spielstand über denselben Speicher.
    private async Task OpenTvAsync()
    {
        if (_env is null) return;
        if (_tv is not null) { if (_tv.WindowState == WindowState.Minimized) _tv.WindowState = WindowState.Normal; _tv.Activate(); return; }
        var view = new Microsoft.Web.WebView2.Wpf.WebView2();
        var tv = new Window { Title = "PartyPrint · Börse", Icon = Icon, Width = 1280, Height = 720, MinWidth = 640, MinHeight = 400,
            Background = Background, Content = view, WindowStartupLocation = WindowStartupLocation.Manual };
        var work = SystemParameters.WorkArea;
        tv.Left = work.Left + 60; tv.Top = work.Top + 60;
        tv.Width = Math.Min(tv.Width, work.Width - 120); tv.Height = Math.Min(tv.Height, work.Height - 120);
        tv.Closed += (_, _) => { if (ReferenceEquals(_tv, tv)) _tv = null; view.Dispose(); };
        _tv = tv;
        tv.Show();
        await view.EnsureCoreWebView2Async(_env);
        Configure(view.CoreWebView2, AppContext.BaseDirectory, false);
        // Doppelklick in der Seite schaltet Vollbild: das Fenster füllt dann den Bildschirm, auf dem es gerade steht.
        bool full = false;
        void SetFull(bool on)
        {
            full = on;
            tv.WindowState = WindowState.Normal;
            tv.WindowStyle = on ? WindowStyle.None : WindowStyle.SingleBorderWindow;
            tv.ResizeMode = on ? ResizeMode.NoResize : ResizeMode.CanResize;
            if (on) tv.WindowState = WindowState.Maximized;
            view.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new { type = "tvFullResult", full = on }, JsonOptions));
        }
        view.CoreWebView2.WebMessageReceived += (_, e) =>
        {
            if (!IsUiSource(e.Source) || e.WebMessageAsJson.Length > 200) return;
            try
            {
                using var doc = JsonDocument.Parse(e.WebMessageAsJson);
                if (doc.RootElement.ValueKind != JsonValueKind.Object || Value(doc.RootElement, "type") != "tvFull") return;
                bool? wanted = doc.RootElement.TryGetProperty("on", out var on) && on.ValueKind is JsonValueKind.True or JsonValueKind.False ? on.GetBoolean() : null;
                SetFull(wanted ?? !full);
            }
            catch (JsonException) { }
        };
        view.CoreWebView2.Navigate(Home.AbsoluteUri + "?tv=1#boerse");
    }

    private async void ReceiveMessage(object? sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if (!IsUiSource(e.Source) || e.WebMessageAsJson.Length > 300_000) return;
        try
        {
            using var doc = JsonDocument.Parse(e.WebMessageAsJson);
            var obj = doc.RootElement;
            if (obj.ValueKind != JsonValueKind.Object) return;
            var type = Value(obj,"type");
            var id = Value(obj,"requestId");
            if (id is null || id.Length == 0 || id.Length > 100) return;
            var printer = Value(obj,"printerName");
            if (printer is not null && printer.Length > 256) return;
            if (type == "openTv") { await OpenTvAsync(); return; }
            if (type == "printQueue" || type == "cancelJob")
            {
                var name = printer ?? _selectedPrinter;
                if (string.IsNullOrWhiteSpace(name)) { Reply(new { type = "printQueueResult", requestId = id, ok = false, printer = (string?)null, jobs = Array.Empty<object>(), message = "Kein Drucker ausgewählt." }); return; }
                string? note = null;
                if (type == "cancelJob")
                {
                    int jobId = obj.TryGetProperty("jobId", out var j) && j.ValueKind == JsonValueKind.Number && j.TryGetInt32(out var n) ? n : -1;
                    try { if (jobId < 0) throw new ArgumentException(); await Task.Run(() => PrinterService.CancelJob(name, jobId)); note = "Auftrag wird gelöscht."; }
                    catch (Exception) { note = "Auftrag konnte nicht gelöscht werden. Ggf. über Windows-Einstellungen › Drucker löschen."; }
                }
                try
                {
                    var jobs = await Task.Run(() => PrinterService.GetJobs(name));
                    var snap = await Task.Run(() => PrinterService.GetSnapshot(name));
                    Reply(new { type = "printQueueResult", requestId = id, ok = true, printer = name, status = snap.Status,
                        jobs = jobs.Select(x => new { id = x.Id, name = x.Name, state = x.State, detail = x.Detail, pages = x.Pages, pagesPrinted = x.PagesPrinted, submitted = x.Submitted.ToString("o") }),
                        message = note });
                }
                catch (Exception) { Reply(new { type = "printQueueResult", requestId = id, ok = false, printer = name, jobs = Array.Empty<object>(), message = "Windows-Warteschlange konnte nicht gelesen werden." }); }
                return;
            }
            if (type == "printerStatus")
            {
                var snapshot = await Task.Run(() => PrinterService.GetSnapshot(printer ?? _selectedPrinter));
                if (printer is not null || _selectedPrinter is null)
                    _selectedPrinter = snapshot.Selected?.Name;
                Reply(new { type = "printerStatusResult", requestId = id,
                    ok = snapshot.Status != "unknown", printers = snapshot.Printers,
                    selectedPrinter = snapshot.Selected?.Name, status = snapshot.Status, message = snapshot.Message });
            }
            else if (type == "print")
            {
                if (_completed.TryGetValue(id, out var completed)) { Reply(completed); return; }
                if (_printing) { if (_activeRequestId != id) Reply(PrintResult(id,false,"busy","Ein Druckauftrag läuft bereits.")); return; }
                var url = Value(obj,"url");
                var uri = url is null ? null : ValidateTemplate(url);
                if (uri is null) { Reply(PrintResult(id,false,"invalidRequest","Ungültige lokale Druckvorlage.")); return; }
                _printing = true;
                _activeRequestId = id;
                object result;
                try { result = await PrintAsync(id, uri, printer ?? _selectedPrinter); }
                catch (Exception)
                {
                    // Unknown outcome after an exception: never auto-retry a potentially submitted job.
                    result = PrintResult(id,false,"unknown","Druckausgang unklar. Warteschlange und Etiketten prüfen, dann ggf. bewusst neu drucken.");
                }
                finally { _printing = false; _activeRequestId = null; }
                _completed[id] = result;
                _recent.Enqueue(id);
                while (_recent.Count > 1024) _completed.Remove(_recent.Dequeue());
                Reply(result);
            }
        }
        catch (JsonException) { /* malformed input cannot invoke a printer */ }
    }

    private async Task<object> PrintAsync(string id, Uri uri, string? printer)
    {
        var snapshot = await Task.Run(() => PrinterService.GetSnapshot(printer));
        if (snapshot.Selected is null)
            return PrintResult(id,false,snapshot.Status,snapshot.Message);
        if (snapshot.Status != "ready")
            return PrintResult(id,false,snapshot.Status,snapshot.Message);
        var selected = snapshot.Selected.Name;
        if (!await Task.Run(() => PrinterService.ConfirmMedia(selected)))
            return PrintResult(id,false,"error","100 × 150 mm wird vom Treiber nicht als verfügbar gemeldet. Bitte benutzerdefiniertes Format 100 × 150 mm im Druckertreiber einstellen und erneut prüfen.");
        _selectedPrinter = selected;

        CoreWebView2 web = PrintView.CoreWebView2;
        var loaded = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
        ulong? navigationId = null;
        EventHandler<CoreWebView2NavigationStartingEventArgs> starting = (_, e) =>
        { if (Uri.TryCreate(e.Uri, UriKind.Absolute, out var u) && u.Equals(uri)) navigationId = e.NavigationId; };
        EventHandler<CoreWebView2NavigationCompletedEventArgs> handler = (_, e) =>
        { if (navigationId == e.NavigationId) loaded.TrySetResult(e.IsSuccess); };
        web.NavigationStarting += starting;
        web.NavigationCompleted += handler;
        try
        {
            web.Navigate(uri.AbsoluteUri);
            if (!await loaded.Task.WaitAsync(TimeSpan.FromSeconds(15)))
                return PrintResult(id,false,"error","Druckvorlage konnte nicht geladen werden.");
            // All templates synchronously create labels; verify they rendered before printing.
            var layout = await web.ExecuteScriptAsync("JSON.stringify({labels:document.querySelectorAll('.label').length, state:document.readyState})");
            string? json = JsonSerializer.Deserialize<string>(layout);
            if (json is null) return PrintResult(id,false,"error","Druckvorlage unvollständig.");
            using var layoutDoc = JsonDocument.Parse(json);
            if (layoutDoc.RootElement.GetProperty("labels").GetInt32() is < 1 or > 150)
                return PrintResult(id,false,"error","Unerwartete Anzahl Drucketiketten.");
            var settings = web.Environment.CreatePrintSettings();
            settings.PrinterName = selected;
            settings.MediaSize = CoreWebView2PrintMediaSize.Custom;
            settings.PageWidth = 100d / 25.4;
            settings.PageHeight = 150d / 25.4;
            settings.MarginTop = settings.MarginBottom = settings.MarginLeft = settings.MarginRight = 0d;
            settings.ScaleFactor = 1d;
            settings.Copies = 1;
            settings.PagesPerSide = 1;
            settings.Duplex = CoreWebView2PrintDuplex.OneSided;
            settings.ShouldPrintHeaderAndFooter = false;
            settings.ShouldPrintBackgrounds = true;
            var outcome = await web.PrintAsync(settings);
            return outcome switch
            {
                CoreWebView2PrintStatus.Succeeded => PrintResult(id,true,"submitted","An Windows-Drucksystem übergeben. Physischer Ausdruck nicht bestätigt."),
                CoreWebView2PrintStatus.PrinterUnavailable => PrintResult(id,false,"printerUnavailable","Drucker nicht verfügbar. Verbindung und Warteschlange prüfen."),
                _ => PrintResult(id,false,"unknown","Drucksystem meldet Fehler. Warteschlange prüfen; kein automatischer Wiederholungsdruck.")
            };
        }
        finally
        {
            web.NavigationStarting -= starting;
            web.NavigationCompleted -= handler;
            web.Stop();
            // Secret mission contents are discarded from the hidden view after every request.
            web.Navigate("about:blank");
        }
    }
}
