const chrono = require('chrono-node');
const { format } = require('date-fns');

function testDateParse(input) {
  console.log(`\n📅 Parsing: "${input}"`);
  console.log(`   Today: ${new Date().toISOString()}`);

  const results = chrono.parse(input, new Date());

  if (results.length === 0) {
    console.log('   ❌ No results from chrono');
    return;
  }

  const result = results[0];
  const parsedDate = result.start.date();

  console.log(`   Chrono result date: ${parsedDate.toISOString()}`);
  console.log(`   Formatted (yyyy-MM-dd): ${format(parsedDate, 'yyyy-MM-dd')}`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = parsedDate < today;
  console.log(`   Is past?: ${isPast}`);

  if (isPast) {
    console.log('   ⚠️  Date is in the past - would return null');
  } else {
    console.log(`   ✅ Valid date: ${format(parsedDate, 'yyyy-MM-dd')}`);
  }
}

// Test cases
testDateParse('next monday');
testDateParse('tomorrow');
testDateParse('jan 15');
testDateParse('february 3');
testDateParse('02-03');
testDateParse('2026-02-03');

console.log('\n' + '='.repeat(60));
