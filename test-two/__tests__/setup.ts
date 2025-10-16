import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import MockRedis from 'ioredis-mock';

let mongod: MongoMemoryServer;
let redisMock: MockRedis;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const mongoUri = mongod.getUri();
  await mongoose.connect(mongoUri);

  redisMock = new MockRedis();

});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
  await redisMock.disconnect();
});