/**
 * Test script to verify phone number normalization functionality
 * Run this with: node -r ts-node/register test-phone-normalization.ts
 */

import { 
  normalizePhoneNumber, 
  isPhoneNumberSearch, 
  phoneNumbersMatch, 
  formatPhoneNumber,
  enhancedPhoneSearch 
} from './lib/utils/phoneNormalization';

// Test cases for phone number normalization
const testCases = [
  {
    input: '4801234567',
    expected: '4801234567',
    description: 'Plain digits'
  },
  {
    input: '480-123-4567',
    expected: '4801234567',
    description: 'Dashes format'
  },
  {
    input: '(480) 123-4567',
    expected: '4801234567',
    description: 'Parentheses format'
  },
  {
    input: '(480)123-4567',
    expected: '4801234567',
    description: 'Parentheses without space'
  },
  {
    input: '480 123 4567',
    expected: '4801234567',
    description: 'Spaces format'
  },
  {
    input: '480.123.4567',
    expected: '4801234567',
    description: 'Dots format'
  },
  {
    input: '+1 (480) 123-4567',
    expected: '14801234567',
    description: 'International format with country code'
  },
  {
    input: '',
    expected: '',
    description: 'Empty string'
  },
  {
    input: 'not-a-phone',
    expected: '',
    description: 'Non-phone string'
  }
];

// Test cases for phone number matching
const matchTestCases = [
  {
    phone1: '4801234567',
    phone2: '480-123-4567',
    expected: true,
    description: 'Plain vs dashes'
  },
  {
    phone1: '(480) 123-4567',
    phone2: '4801234567',
    expected: true,
    description: 'Parentheses vs plain'
  },
  {
    phone1: '480 123 4567',
    phone2: '(480)123-4567',
    expected: true,
    description: 'Spaces vs parentheses'
  },
  {
    phone1: '4801234567',
    phone2: '4801239999',
    expected: false,
    description: 'Different numbers'
  }
];

// Test cases for phone number detection
const detectionTestCases = [
  {
    input: '4801234567',
    expected: true,
    description: '10 digits - phone number'
  },
  {
    input: '480-123-4567',
    expected: true,
    description: 'Formatted phone number'
  },
  {
    input: 'john',
    expected: false,
    description: 'Name - not phone number'
  },
  {
    input: '123',
    expected: false,
    description: 'Too short - not phone number'
  },
  {
    input: 'test@email.com',
    expected: false,
    description: 'Email - not phone number'
  }
];

// Test cases for enhanced search
const searchTestCases = [
  {
    query: '480-123-4567',
    text: '4801234567',
    expected: true,
    description: 'Phone search - formatted vs plain'
  },
  {
    query: '4801234567',
    text: '(480) 123-4567',
    expected: true,
    description: 'Phone search - plain vs formatted'
  },
  {
    query: 'john',
    text: 'john doe',
    expected: true,
    description: 'Name search - partial match'
  },
  {
    query: '4801234567',
    text: 'john doe',
    expected: false,
    description: 'Phone search vs name text'
  }
];

// Run tests
function runTests() {
  console.log('🧪 Testing Phone Number Normalization\n');
  
  // Test normalization
  console.log('📱 Normalization Tests:');
  testCases.forEach((test, index) => {
    const result = normalizePhoneNumber(test.input);
    const passed = result === test.expected;
    console.log(`${passed ? '✅' : '❌'} Test ${index + 1}: ${test.description}`);
    console.log(`   Input: "${test.input}" -> Expected: "${test.expected}" -> Got: "${result}"`);
    if (!passed) {
      console.log(`   ❌ FAILED: Expected "${test.expected}", got "${result}"`);
    }
  });
  
  console.log('\n🔍 Phone Number Detection Tests:');
  detectionTestCases.forEach((test, index) => {
    const result = isPhoneNumberSearch(test.input);
    const passed = result === test.expected;
    console.log(`${passed ? '✅' : '❌'} Test ${index + 1}: ${test.description}`);
    console.log(`   Input: "${test.input}" -> Expected: ${test.expected} -> Got: ${result}`);
    if (!passed) {
      console.log(`   ❌ FAILED: Expected ${test.expected}, got ${result}`);
    }
  });
  
  console.log('\n🤝 Phone Number Matching Tests:');
  matchTestCases.forEach((test, index) => {
    const result = phoneNumbersMatch(test.phone1, test.phone2);
    const passed = result === test.expected;
    console.log(`${passed ? '✅' : '❌'} Test ${index + 1}: ${test.description}`);
    console.log(`   "${test.phone1}" vs "${test.phone2}" -> Expected: ${test.expected} -> Got: ${result}`);
    if (!passed) {
      console.log(`   ❌ FAILED: Expected ${test.expected}, got ${result}`);
    }
  });
  
  console.log('\n🔎 Enhanced Search Tests:');
  searchTestCases.forEach((test, index) => {
    const result = enhancedPhoneSearch(test.query, test.text);
    const passed = result === test.expected;
    console.log(`${passed ? '✅' : '❌'} Test ${index + 1}: ${test.description}`);
    console.log(`   Query: "${test.query}" vs Text: "${test.text}" -> Expected: ${test.expected} -> Got: ${result}`);
    if (!passed) {
      console.log(`   ❌ FAILED: Expected ${test.expected}, got ${result}`);
    }
  });
  
  console.log('\n📋 Format Phone Number Tests:');
  const formatTests = [
    { input: '4801234567', expected: '480-123-4567' },
    { input: '480-123-4567', expected: '480-123-4567' },
    { input: '(480) 123-4567', expected: '480-123-4567' },
    { input: '1234567890', expected: '123-456-7890' },
    { input: '123456789', expected: '123456789' }, // Too short, should return original
  ];
  
  formatTests.forEach((test, index) => {
    const result = formatPhoneNumber(test.input);
    const passed = result === test.expected;
    console.log(`${passed ? '✅' : '❌'} Format Test ${index + 1}:`);
    console.log(`   Input: "${test.input}" -> Expected: "${test.expected}" -> Got: "${result}"`);
    if (!passed) {
      console.log(`   ❌ FAILED: Expected "${test.expected}", got "${result}"`);
    }
  });
  
  console.log('\n🎉 Phone number normalization tests completed!');
}

// Export for use in other files
export { runTests };

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}
