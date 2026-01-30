// Sample data generators for testing

const generateMalwareFeatures = (isMalicious = true) => {
  if (isMalicious) {
    return {
      fileSize: 0.7 + Math.random() * 0.3,
      executionAttempts: 0.8 + Math.random() * 0.2,
      systemCalls: 0.8 + Math.random() * 0.15,
      networkActivity: 0.6 + Math.random() * 0.3
    };
  } else {
    return {
      fileSize: Math.random() * 0.4,
      executionAttempts: Math.random() * 0.3,
      systemCalls: Math.random() * 0.3,
      networkActivity: Math.random() * 0.4
    };
  }
};

const generatePhishingFeatures = (isPhishing = true) => {
  if (isPhishing) {
    return {
      suspiciousLinks: 0.8 + Math.random() * 0.2,
      urgentLanguage: 0.7 + Math.random() * 0.3,
      spoofedDomain: 0.7 + Math.random() * 0.3,
      requestsCredentials: 0.8 + Math.random() * 0.2
    };
  } else {
    return {
      suspiciousLinks: Math.random() * 0.3,
      urgentLanguage: Math.random() * 0.4,
      spoofedDomain: Math.random() * 0.3,
      requestsCredentials: Math.random() * 0.3
    };
  }
};

const generateUnauthorizedAccessData = (isUnauthorized = true) => {
  if (isUnauthorized) {
    return {
      failedLoginAttempts: 5 + Math.floor(Math.random() * 5),
      unusualTimeAccess: Math.random() > 0.3,
      unknownLocation: Math.random() > 0.4,
      privilegeEscalation: Math.random() > 0.5,
      suspiciousIP: Math.random() > 0.4
    };
  } else {
    return {
      failedLoginAttempts: Math.floor(Math.random() * 2),
      unusualTimeAccess: false,
      unknownLocation: false,
      privilegeEscalation: false,
      suspiciousIP: false
    };
  }
};

const generateTrafficData = (anomalous = false) => {
  if (anomalous) {
    const scenarios = [
      {
        packetsPerSecond: 1500 + Math.random() * 1000,
        bandwidth: 20000000 + Math.random() * 30000000,
        activeConnections: 300 + Math.floor(Math.random() * 200),
        destinationPort: [8080, 8888, 9999, 31337][Math.floor(Math.random() * 4)],
        protocol: ['UNKNOWN', 'CUSTOM', 'IRC'][Math.floor(Math.random() * 3)]
      },
      {
        packetsPerSecond: 600 + Math.random() * 400,
        bandwidth: 8000000 + Math.random() * 5000000,
        activeConnections: 180 + Math.floor(Math.random() * 100),
        destinationPort: [135, 139, 445, 3389][Math.floor(Math.random() * 4)],
        protocol: 'SMB'
      }
    ];
    return scenarios[Math.floor(Math.random() * scenarios.length)];
  } else {
    return {
      packetsPerSecond: 80 + Math.random() * 40,
      bandwidth: 800000 + Math.random() * 400000,
      activeConnections: 40 + Math.floor(Math.random() * 20),
      destinationPort: [80, 443, 22][Math.floor(Math.random() * 3)],
      protocol: ['HTTP', 'HTTPS', 'SSH'][Math.floor(Math.random() * 3)]
    };
  }
};

const generateBehaviorData = (anomalous = false) => {
  if (anomalous) {
    return {
      dataExfiltrationAttempt: Math.random() > 0.4,
      unusualDataTransfer: Math.random() > 0.3,
      multipleFailedAuths: Math.random() > 0.5,
      lateralMovement: Math.random() > 0.6,
      privilegedCommandExecution: Math.random() > 0.5
    };
  } else {
    return {
      dataExfiltrationAttempt: false,
      unusualDataTransfer: false,
      multipleFailedAuths: false,
      lateralMovement: false,
      privilegedCommandExecution: false
    };
  }
};

module.exports = {
  generateMalwareFeatures,
  generatePhishingFeatures,
  generateUnauthorizedAccessData,
  generateTrafficData,
  generateBehaviorData
};
