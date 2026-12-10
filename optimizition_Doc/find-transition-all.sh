#!/bin/bash

# Script to find and report all instances of "transition: all" in CSS files
# This helps identify performance issues where transitions check all CSS properties

echo "🔍 Searching for 'transition: all' in CSS files..."
echo "=================================================="
echo ""

# Find all CSS files with "transition: all"
files=$(grep -rl "transition.*all" src/app --include="*.css" 2>/dev/null)

if [ -z "$files" ]; then
    echo "✅ No instances of 'transition: all' found!"
    exit 0
fi

# Count total instances
total=$(grep -r "transition.*all" src/app --include="*.css" 2>/dev/null | wc -l | tr -d ' ')

echo "⚠️  Found $total instances of 'transition: all' in the following files:"
echo ""

# List files with line numbers
while IFS= read -r file; do
    count=$(grep -c "transition.*all" "$file" 2>/dev/null)
    echo "📄 $file ($count instances)"
    
    # Show the actual lines
    grep -n "transition.*all" "$file" 2>/dev/null | while IFS=: read -r line_num line_content; do
        echo "   Line $line_num: $(echo "$line_content" | xargs)"
    done
    echo ""
done <<< "$files"

echo "=================================================="
echo "📊 Summary:"
echo "   Total files: $(echo "$files" | wc -l | tr -d ' ')"
echo "   Total instances: $total"
echo ""
echo "💡 Recommendation:"
echo "   Replace 'transition: all' with specific properties like:"
echo "   transition: opacity 0.3s ease, transform 0.3s ease;"
echo ""
echo "   This prevents the browser from checking all 300+ CSS properties"
echo "   on every transition, significantly improving performance."
echo ""
