// TensorFlow is optional - requires Visual Studio Build Tools on Windows
let tf;
try {
  tf = require('@tensorflow/tfjs-node');
} catch (error) {
  console.warn('⚠️ TensorFlow not available. Advanced ML features will use simulation mode.');
  console.warn('To enable TensorFlow: Install Visual Studio Build Tools and run: npm install @tensorflow/tfjs-node');
}

/**
 * Advanced ML Model for Threat Detection using TensorFlow
 * Uses neural networks for better threat prediction
 * Falls back to simulation if TensorFlow is not available
 */
class AdvancedMLModel {
  constructor() {
    this.model = null;
    this.isTraining = false;
    this.trainingData = [];
    this.modelPath = './models/threat-detection-model';
  }

  /**
   * Build a neural network model for threat detection
   */
  async buildModel() {
    if (!tf) {
      console.log('📊 Using simulation mode (TensorFlow not available)');
      this.model = 'simulation';
      return this.model;
    }

    // Create a sequential model
    this.model = tf.sequential({
      layers: [
        // Input layer
        tf.layers.dense({
          inputShape: [10], // 10 features
          units: 64,
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        // Dropout for regularization
        tf.layers.dropout({ rate: 0.3 }),
        
        // Hidden layer 1
        tf.layers.dense({
          units: 128,
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.batchNormalization(),
        tf.layers.dropout({ rate: 0.3 }),
        
        // Hidden layer 2
        tf.layers.dense({
          units: 64,
          activation: 'relu',
          kernelInitializer: 'heNormal'
        }),
        tf.layers.dropout({ rate: 0.2 }),
        
        // Hidden layer 3
        tf.layers.dense({
          units: 32,
          activation: 'relu'
        }),
        
        // Output layer - 5 threat categories
        tf.layers.dense({
          units: 5,
          activation: 'softmax'
        })
      ]
    });

    // Compile the model
    this.model.compile({
      optimizer: tf.train.adam(0.001),
      loss: 'categoricalCrossentropy',
      metrics: ['accuracy', 'precision', 'recall']
    });

    console.log('✅ Advanced ML Model built successfully');
    return this.model;
  }

  /**
   * Prepare training data
   */
  prepareTrainingData(threats) {
    const features = [];
    const labels = [];

    threats.forEach(threat => {
      // Extract features (10 features)
      const featureVector = [
        threat.severity || 0,
        threat.confidence || 0,
        threat.networkActivity || 0,
        threat.fileActivity || 0,
        threat.processActivity || 0,
        threat.registryActivity || 0,
        threat.memoryActivity || 0,
        threat.connectionCount || 0,
        threat.dataTransferred || 0,
        threat.anomalyScore || 0
      ];

      features.push(featureVector);

      // One-hot encode labels (5 categories)
      const label = this.encodeLabel(threat.type);
      labels.push(label);
    });

    return {
      features: tf.tensor2d(features),
      labels: tf.tensor2d(labels)
    };
  }

  /**
   * Encode threat type to one-hot vector
   */
  encodeLabel(threatType) {
    const categories = {
      'malware': [1, 0, 0, 0, 0],
      'phishing': [0, 1, 0, 0, 0],
      'ddos': [0, 0, 1, 0, 0],
      'intrusion': [0, 0, 0, 1, 0],
      'ransomware': [0, 0, 0, 0, 1]
    };
    return categories[threatType] || [0, 0, 0, 0, 0];
  }

  /**
   * Decode prediction to threat type
   */
  decodeLabel(prediction) {
    const categories = ['malware', 'phishing', 'ddos', 'intrusion', 'ransomware'];
    const maxIndex = prediction.indexOf(Math.max(...prediction));
    return categories[maxIndex];
  }

  /**
   * Train the model with historical data
   */
  async trainModel(threats, epochs = 50) {
    if (!this.model) {
      await this.buildModel();
    }

    this.isTraining = true;
    console.log('🎓 Training Advanced ML Model...');

    const { features, labels } = this.prepareTrainingData(threats);

    try {
      const history = await this.model.fit(features, labels, {
        epochs: epochs,
        batchSize: 32,
        validationSplit: 0.2,
        shuffle: true,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            if (epoch % 10 === 0) {
              console.log(`Epoch ${epoch}: loss = ${logs.loss.toFixed(4)}, accuracy = ${logs.acc.toFixed(4)}`);
            }
          }
        }
      });

      // Clean up tensors
      features.dispose();
      labels.dispose();

      this.isTraining = false;
      console.log('✅ Model training completed');
      
      return history;
    } catch (error) {
      this.isTraining = false;
      console.error('❌ Error training model:', error);
      throw error;
    }
  }

  /**
   * Predict threat using the trained model
   */
  async predict(features) {
    if (!this.model) {
      throw new Error('Model not built. Please train or load a model first.');
    }

    // Convert features to tensor
    const inputTensor = tf.tensor2d([features]);
    
    // Make prediction
    const prediction = this.model.predict(inputTensor);
    const predictionArray = await prediction.array();
    
    // Clean up tensors
    inputTensor.dispose();
    prediction.dispose();

    const probabilities = predictionArray[0];
    const threatType = this.decodeLabel(probabilities);
    const confidence = Math.max(...probabilities);

    return {
      threatType,
      confidence,
      probabilities: {
        malware: probabilities[0],
        phishing: probabilities[1],
        ddos: probabilities[2],
        intrusion: probabilities[3],
        ransomware: probabilities[4]
      },
      isThreat: confidence > 0.7,
      severity: this.calculateSeverity(confidence, threatType)
    };
  }

  /**
   * Calculate severity based on confidence and threat type
   */
  calculateSeverity(confidence, threatType) {
    const severityMap = {
      'ransomware': 4,
      'intrusion': 3.5,
      'malware': 3,
      'ddos': 2.5,
      'phishing': 2
    };

    const baseSeverity = severityMap[threatType] || 2;
    return Math.min(5, baseSeverity * confidence);
  }

  /**
   * Save the trained model
   */
  async saveModel() {
    if (!this.model) {
      throw new Error('No model to save');
    }

    await this.model.save(`file://${this.modelPath}`);
    console.log('✅ Model saved successfully');
  }

  /**
   * Load a pre-trained model
   */
  async loadModel() {
    try {
      this.model = await tf.loadLayersModel(`file://${this.modelPath}/model.json`);
      console.log('✅ Model loaded successfully');
      return this.model;
    } catch (error) {
      console.log('⚠️ No pre-trained model found. Building new model...');
      await this.buildModel();
    }
  }

  /**
   * Evaluate model performance
   */
  async evaluate(testThreats) {
    if (!this.model) {
      throw new Error('Model not built');
    }

    const { features, labels } = this.prepareTrainingData(testThreats);
    const result = await this.model.evaluate(features, labels);
    
    const loss = await result[0].data();
    const accuracy = await result[1].data();

    features.dispose();
    labels.dispose();
    result[0].dispose();
    result[1].dispose();

    return {
      loss: loss[0],
      accuracy: accuracy[0]
    };
  }

  /**
   * Get model summary
   */
  getModelSummary() {
    if (!this.model) {
      return null;
    }
    this.model.summary();
  }
}

module.exports = AdvancedMLModel;
