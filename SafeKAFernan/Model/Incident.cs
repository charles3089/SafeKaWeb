using System;

namespace SafeKAFernan.Model
{
    public class Incident
    {
        public string Service { get; set; }    // "Police", "FireStation", "Ambulance"
        public DateTime Timestamp { get; set; }
        public string Location { get; set; }
    }
}