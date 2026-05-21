using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using System;

namespace MyReactApp.Server.Models
{
    public class LogDocument
    {
        [BsonId]
        [BsonRepresentation(BsonType.ObjectId)]
        public string? Id { get; set; }

        public string? Level { get; set; }
        public string? Message { get; set; }
        public object? Details { get; set; }
        public DateTime Timestamp { get; set; }
        public string? Source { get; set; }
    }
}