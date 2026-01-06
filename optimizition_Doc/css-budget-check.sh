#!/bin/bash

# CSS Optimization Progress Tracker
# This script shows current CSS budget status and optimization progress

echo "🎨 CSS Budget Status Report"
echo "======================================"
echo ""
echo "Budget Limit: 6.00 KB per component"
echo ""

# Build the project and capture warnings
echo "📊 Building project to check current status..."
npm run build:stats 2>&1 | grep "exceeded maximum budget" > /tmp/css-warnings.txt

if [ ! -s /tmp/css-warnings.txt ]; then
    echo "✅ All CSS files are within budget!"
    exit 0
fi

echo "⚠️  Files Exceeding Budget:"
echo ""

# Parse and display warnings
while IFS= read -r line; do
    # Extract file name and size info
    file=$(echo "$line" | sed 's/.*src\//src\//' | sed 's/ exceeded.*//')
    over=$(echo "$line" | grep -o 'not met by [^ ]*' | sed 's/not met by //')
    total=$(echo "$line" | grep -o 'total of [^ ]*' | sed 's/total of //')
    
    # Calculate priority
    over_bytes=$(echo "$over" | sed 's/[^0-9.]//g')
    if (( $(echo "$over_bytes > 2" | bc -l) )); then
        priority="🔴 Critical"
    elif (( $(echo "$over_bytes > 1" | bc -l) )); then
        priority="🟡 High"
    else
        priority="🟢 Low"
    fi
    
    echo "$priority"
    echo "  File: $file"
    echo "  Total: $total | Over: $over"
    echo ""
done < /tmp/css-warnings.txt

# Count total files
total_files=$(wc -l < /tmp/css-warnings.txt | tr -d ' ')

echo "======================================"
echo "📈 Summary:"
echo "  Files over budget: $total_files"
echo ""
echo "🎯 Next Steps:"
echo "  1. Focus on files with 🔴 Critical priority"
echo "  2. Remove duplicate CSS rules"
echo "  3. Extract common styles to shared file"
echo "  4. Remove unnecessary vendor prefixes"
echo "  5. Optimize transition properties"
echo ""
echo "💡 Quick Wins:"
echo "  - Files under 1 KB over: Easy to fix"
echo "  - Look for duplicate selectors"
echo "  - Remove commented code"
echo "  - Consolidate similar rules"
echo ""

# Cleanup
rm /tmp/css-warnings.txt
