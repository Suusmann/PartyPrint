using System.Printing;
using System.IO;

namespace PartyPrint.Windows;

internal sealed record PrinterInfo(string Name, string PortName, bool IsUsb, string Status, int QueueJobs, string Detail);
internal sealed record PrintJobEntry(int Id, string Name, string State, string Detail, int Pages, int PagesPrinted, DateTime Submitted);
internal sealed record PrinterSnapshot(IReadOnlyList<PrinterInfo> Printers, PrinterInfo? Selected, string Status, string Message);
internal static class PrinterService
{
    // Queue status is driver/spooler information, not a sensor on the physical label printer.
    private const PrintQueueStatus Fault = PrintQueueStatus.Error | PrintQueueStatus.PaperJam |
        PrintQueueStatus.PaperOut | PrintQueueStatus.PaperProblem | PrintQueueStatus.UserIntervention |
        PrintQueueStatus.Paused | PrintQueueStatus.PendingDeletion | PrintQueueStatus.DoorOpen |
        PrintQueueStatus.OutOfMemory | PrintQueueStatus.ServerUnknown;
    private const PrintQueueStatus Busy = PrintQueueStatus.Busy | PrintQueueStatus.Printing |
        PrintQueueStatus.Processing | PrintQueueStatus.WarmingUp | PrintQueueStatus.Initializing |
        PrintQueueStatus.IOActive;

    private static PrinterInfo Inspect(PrintQueue q)
    {
        try
        {
            q.Refresh();
            var s = q.QueueStatus;
            var port = q.QueuePort?.Name ?? "";
            int jobs = q.NumberOfJobs;
            string state = (s & PrintQueueStatus.Offline) != 0 ? "offline"
                : (s & Fault) != 0 ? "error"
                : (s & PrintQueueStatus.NotAvailable) != 0 ? "unknown"
                : (s & Busy) != 0 || jobs > 0 ? "busy" : "ready";
            return new(q.Name, port,
                port.StartsWith("USB", StringComparison.OrdinalIgnoreCase), state, jobs,
                state == "ready" ? "Windows-Warteschlange verfügbar; kein physischer Verbindungsnachweis." : s.ToString());
        }
        catch (Exception ex) when (ex is PrintSystemException or UnauthorizedAccessException or IOException)
        {
            return new(q.Name, "", false, "unknown", -1, "Status konnte nicht gelesen werden.");
        }
    }

    public static PrinterSnapshot GetSnapshot(string? name)
    {
        try
        {
            using var server = new LocalPrintServer();
            var list = new List<PrinterInfo>();
            foreach (var q in server.GetPrintQueues(new[] { EnumeratedPrintQueueTypes.Local }))
            {
                using (q) list.Add(Inspect(q));
            }
            list.Sort((a,b) => StringComparer.OrdinalIgnoreCase.Compare(a.Name,b.Name));
            PrinterInfo? selected;
            if (!string.IsNullOrWhiteSpace(name))
                selected = list.FirstOrDefault(x => x.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
            else
            {
                var possible = list.Where(x => x.Name.Contains("PR40", StringComparison.OrdinalIgnoreCase)).ToArray();
                selected = possible.Length == 1 ? possible[0] : null;
            }
            return selected is null ? new(list, null, "notConfigured",
                    "Bitte den installierten Inateck PR40_W ausdrücklich auswählen; kein automatischer Ersatzdrucker.")
                : new(list, selected, selected.Status, selected.Detail);
        }
        catch (Exception ex) when (ex is PrintSystemException or UnauthorizedAccessException or IOException)
        {
            return new(Array.Empty<PrinterInfo>(), null, "unknown", "Windows-Druckdienst oder Warteschlange derzeit nicht verfügbar.");
        }
    }

    /* Aufträge der Windows-Warteschlange eines Druckers (nur lesen). State: sending, waiting, printing,
       paused, error, offline, deleting, done. */
    public static IReadOnlyList<PrintJobEntry> GetJobs(string name)
    {
        var list = new List<PrintJobEntry>();
        using var server = new LocalPrintServer();
        using var q = server.GetPrintQueue(name);
        q.Refresh();
        foreach (var job in q.GetPrintJobInfoCollection())
        {
            using (job)
            {
                try
                {
                    job.Refresh();
                    var s = job.JobStatus;
                    string state = (s & (PrintJobStatus.Deleting | PrintJobStatus.Deleted)) != 0 ? "deleting"
                        : (s & PrintJobStatus.Offline) != 0 ? "offline"
                        : (s & (PrintJobStatus.Error | PrintJobStatus.Blocked | PrintJobStatus.UserIntervention | PrintJobStatus.PaperOut)) != 0 ? "error"
                        : (s & PrintJobStatus.Paused) != 0 ? "paused"
                        : (s & (PrintJobStatus.Printed | PrintJobStatus.Completed)) != 0 ? "done"
                        : (s & PrintJobStatus.Printing) != 0 ? "printing"
                        : (s & PrintJobStatus.Spooling) != 0 ? "sending"
                        : "waiting";
                    list.Add(new(job.JobIdentifier, job.Name ?? "Druckauftrag", state, s.ToString(),
                        job.NumberOfPages, job.NumberOfPagesPrinted, DateTime.SpecifyKind(job.TimeJobSubmitted, DateTimeKind.Utc)));
                }
                catch (Exception ex) when (ex is PrintSystemException or InvalidOperationException) { }
            }
        }
        list.Sort((a, b) => a.Submitted.CompareTo(b.Submitted));
        return list;
    }

    /* Einen hängenden Auftrag aus der Windows-Warteschlange löschen. */
    public static bool CancelJob(string name, int jobId)
    {
        using var server = new LocalPrintServer();
        using var q = server.GetPrintQueue(name);
        using var job = q.GetJob(jobId);
        job.Cancel();
        return true;
    }

    public static bool ConfirmMedia(string name)
    {
        using var server = new LocalPrintServer();
        using var q = server.GetPrintQueue(name);
        q.Refresh();
        var ticket = q.UserPrintTicket ?? q.DefaultPrintTicket;
        // Exact custom dimensions are essential (4 x 6 inches is not exactly 100 x 150 mm).
        static bool Match(PageMediaSize? m)
        {
            const double tolerance = 0.6; // device-independent pixels (~0.16 mm)
            return m?.Width is double w && m.Height is double h
                && Math.Abs(w - 100 * 96d / 25.4) <= tolerance
                && Math.Abs(h - 150 * 96d / 25.4) <= tolerance;
        }
        if (Match(ticket?.PageMediaSize)) return true;
        return q.GetPrintCapabilities(ticket).PageMediaSizeCapability.Any(Match);
    }
}
