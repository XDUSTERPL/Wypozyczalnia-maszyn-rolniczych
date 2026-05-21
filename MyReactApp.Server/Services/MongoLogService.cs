using Microsoft.Extensions.Configuration;
using MongoDB.Driver;
using MyReactApp.Server.Models;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace MyReactApp.Server.Services
{
    public class MongoLogService
    {
        private readonly IMongoCollection<LogDocument> _collection;
        private readonly string _dbName;
        private readonly string _collName;

        public MongoLogService(IConfiguration config, IMongoClient client)
        {
            var mongoSection = config.GetSection("Mongo");
            _dbName = mongoSection.GetValue<string>("Database") ?? "logsdb";
            _collName = mongoSection.GetValue<string>("Collection") ?? "logs";

            var db = client.GetDatabase(_dbName);
            _collection = db.GetCollection<LogDocument>(_collName);

            Console.WriteLine($"[MongoLogService] Initialized. DB: {_dbName}, Collection: {_collName}");
        }

        public async Task InsertAsync(LogDocument doc)
        {
            try
            {
                if (doc == null) throw new ArgumentNullException(nameof(doc));
                await _collection.InsertOneAsync(doc);
                Console.WriteLine($"[MongoLogService] Inserted log (Level={doc.Level}) at {doc.Timestamp:o}");
            }
            catch (Exception ex)
            {
                // Log to server output for debugging
                Console.Error.WriteLine($"[MongoLogService] Insert error: {ex.GetType().Name}: {ex.Message}");
                throw;
            }
        }

        public async Task<List<LogDocument>> GetRecentAsync(int limit = 50)
        {
            try
            {
                var sort = Builders<LogDocument>.Sort.Descending(d => d.Timestamp);
                var list = await _collection.Find(FilterDefinition<LogDocument>.Empty)
                                            .Sort(sort)
                                            .Limit(limit)
                                            .ToListAsync();
                Console.WriteLine($"[MongoLogService] GetRecent returned {list.Count} items");
                return list;
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"[MongoLogService] Read error: {ex.GetType().Name}: {ex.Message}");
                throw;
            }
        }
    }
}