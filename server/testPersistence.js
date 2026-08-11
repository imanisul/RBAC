const { MongoClient, ObjectId } = require('mongodb');

const uri = 'mongodb://127.0.0.1:27017/nexacrm';
const baseUrl = 'http://127.0.0.1:5001/api';

async function runTests() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB directly.');
    const db = client.db('nexacrm');

    // 1. Authenticate as Admin
    console.log('\n--- AUTHENTICATION ---');
    
    let res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@nexacrm.local', password: 'Admin@12345' })
    });
    let data = await res.json();
    if (!data.success) throw new Error('Login failed: ' + data.message);
    
    const cookies = res.headers.get('set-cookie').split(',').map(c => c.split(';')[0]).join('; ');
    const headers = { 'Content-Type': 'application/json', 'Cookie': cookies };
    console.log('✅ Admin logged in.');

    // 2. Project Lifecycle
    console.log('\n--- PROJECT LIFECYCLE ---');
    res = await fetch(`${baseUrl}/projects`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: 'E2E Test Project', description: 'Verifying DB persistence', status: 'ACTIVE' })
    });
    data = await res.json();
    if (!data.success) throw new Error('Project creation failed');
    const projectId = data.data._id;
    console.log('✅ Project created via API. ID:', projectId);

    // Direct MongoDB Check
    let projectDoc = await db.collection('projects').findOne({ _id: new ObjectId(projectId) });
    if (projectDoc && projectDoc.name === 'E2E Test Project') {
      console.log('✅ Project explicitly found in MongoDB.');
    } else {
      throw new Error('Project not found in MongoDB!');
    }

    // Update Project
    res = await fetch(`${baseUrl}/projects/${projectId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ name: 'E2E Test Project - Updated' })
    });
    
    projectDoc = await db.collection('projects').findOne({ _id: new ObjectId(projectId) });
    if (projectDoc && projectDoc.name === 'E2E Test Project - Updated') {
      console.log('✅ Project update explicitly verified in MongoDB.');
    } else {
      throw new Error('Project update failed in MongoDB!');
    }

    // 3. Task Lifecycle
    console.log('\n--- TASK LIFECYCLE ---');
    res = await fetch(`${baseUrl}/tasks`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ title: 'E2E Task', description: 'Task for persistence check', projectId: projectId, priority: 'HIGH' })
    });
    data = await res.json();
    const taskId = data.data._id;
    console.log('✅ Task created via API. ID:', taskId);

    let taskDoc = await db.collection('tasks').findOne({ _id: new ObjectId(taskId) });
    if (taskDoc && taskDoc.title === 'E2E Task') {
      console.log('✅ Task explicitly found in MongoDB.');
    } else {
      throw new Error('Task not found in MongoDB!');
    }

    // 4. Audit Log Verification
    console.log('\n--- AUDIT LOG VERIFICATION ---');
    const auditLogs = await db.collection('auditlogs').find({ resourceId: taskId }).toArray();
    if (auditLogs.length > 0) {
      console.log(`✅ Found ${auditLogs.length} audit logs for Task creation in MongoDB.`);
    } else {
      throw new Error('Audit log not found in MongoDB!');
    }

    // 5. Cleanup (Deletion)
    console.log('\n--- CLEANUP ---');
    await fetch(`${baseUrl}/tasks/${taskId}`, { method: 'DELETE', headers });
    taskDoc = await db.collection('tasks').findOne({ _id: new ObjectId(taskId) });
    if (!taskDoc) {
      console.log('✅ Task successfully deleted from MongoDB.');
    } else {
      throw new Error('Task still exists in MongoDB after deletion!');
    }

    await fetch(`${baseUrl}/projects/${projectId}`, { method: 'DELETE', headers });
    projectDoc = await db.collection('projects').findOne({ _id: projectId });
    if (!projectDoc) {
      console.log('✅ Project successfully deleted from MongoDB.');
    } else {
      throw new Error('Project still exists in MongoDB after deletion!');
    }

    console.log('\n🎉 ALL MONGODB E2E TESTS PASSED SUCCESSFULLY! 🎉');
  } catch (error) {
    console.error('❌ TEST FAILED:', error.message);
  } finally {
    await client.close();
  }
}

runTests();
