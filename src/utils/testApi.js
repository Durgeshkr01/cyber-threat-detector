const axios = require('axios');
const {
  generateMalwareFeatures,
  generatePhishingFeatures,
  generateUnauthorizedAccessData,
  generateTrafficData,
  generateBehaviorData
} = require('./sampleData');

const API_URL = 'http://localhost:5000/api';

// Test functions
async function testMalwareDetection() {
  console.log('\n🧪 Testing Malware Detection...\n');
  
  const maliciousFile = generateMalwareFeatures(true);
  const cleanFile = generateMalwareFeatures(false);

  try {
    const maliciousResult = await axios.post(`${API_URL}/detect/malware`, maliciousFile);
    console.log('Malicious File Result:', maliciousResult.data.result);
    
    const cleanResult = await axios.post(`${API_URL}/detect/malware`, cleanFile);
    console.log('Clean File Result:', cleanResult.data.result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function testPhishingDetection() {
  console.log('\n🎣 Testing Phishing Detection...\n');
  
  const phishingEmail = generatePhishingFeatures(true);
  const legitimateEmail = generatePhishingFeatures(false);

  try {
    const phishingResult = await axios.post(`${API_URL}/detect/phishing`, phishingEmail);
    console.log('Phishing Email Result:', phishingResult.data.result);
    
    const legitimateResult = await axios.post(`${API_URL}/detect/phishing`, legitimateEmail);
    console.log('Legitimate Email Result:', legitimateResult.data.result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function testUnauthorizedAccessDetection() {
  console.log('\n🔓 Testing Unauthorized Access Detection...\n');
  
  const suspiciousAccess = generateUnauthorizedAccessData(true);
  const normalAccess = generateUnauthorizedAccessData(false);

  try {
    const suspiciousResult = await axios.post(`${API_URL}/detect/unauthorized-access`, suspiciousAccess);
    console.log('Suspicious Access Result:', suspiciousResult.data.result);
    
    const normalResult = await axios.post(`${API_URL}/detect/unauthorized-access`, normalAccess);
    console.log('Normal Access Result:', normalResult.data.result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function testTrafficAnalysis() {
  console.log('\n🌐 Testing Traffic Analysis...\n');
  
  const anomalousTraffic = generateTrafficData(true);
  const normalTraffic = generateTrafficData(false);

  try {
    const anomalousResult = await axios.post(`${API_URL}/analyze/traffic`, anomalousTraffic);
    console.log('Anomalous Traffic Result:', anomalousResult.data.result);
    
    const normalResult = await axios.post(`${API_URL}/analyze/traffic`, normalTraffic);
    console.log('Normal Traffic Result:', normalResult.data.result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function testBehaviorAnalysis() {
  console.log('\n🕵️ Testing Behavior Analysis...\n');
  
  const anomalousBehavior = generateBehaviorData(true);
  const normalBehavior = generateBehaviorData(false);

  try {
    const anomalousResult = await axios.post(`${API_URL}/analyze/behavior`, anomalousBehavior);
    console.log('Anomalous Behavior Result:', anomalousResult.data.result);
    
    const normalResult = await axios.post(`${API_URL}/analyze/behavior`, normalBehavior);
    console.log('Normal Behavior Result:', normalResult.data.result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function testDemoSimulation() {
  console.log('\n🎬 Testing Demo Simulation...\n');
  
  try {
    const result = await axios.post(`${API_URL}/demo/simulate-traffic`);
    console.log('Demo Simulation Results:');
    result.data.results.forEach(scenario => {
      console.log(`\n${scenario.scenario}:`, scenario.analysis);
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function getThreatStats() {
  console.log('\n📊 Fetching Threat Statistics...\n');
  
  try {
    const result = await axios.get(`${API_URL}/threats/stats`);
    console.log('Threat Statistics:', result.data.stats);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

async function getThreatHistory() {
  console.log('\n📜 Fetching Threat History...\n');
  
  try {
    const result = await axios.get(`${API_URL}/threats/history?limit=10`);
    console.log(`Found ${result.data.threats.length} threats in history`);
    result.data.threats.slice(0, 3).forEach(threat => {
      console.log(`- ${threat.type}: ${threat.confidence}% (${threat.severity})`);
    });
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('╔═══════════════════════════════════════════════════════╗');
  console.log('║   🧪 Running All Tests                              ║');
  console.log('╚═══════════════════════════════════════════════════════╝');

  await testMalwareDetection();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testPhishingDetection();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testUnauthorizedAccessDetection();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testTrafficAnalysis();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testBehaviorAnalysis();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await testDemoSimulation();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await getThreatStats();
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  await getThreatHistory();

  console.log('\n✅ All tests completed!');
}

// Run tests if executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testMalwareDetection,
  testPhishingDetection,
  testUnauthorizedAccessDetection,
  testTrafficAnalysis,
  testBehaviorAnalysis,
  runAllTests
};
