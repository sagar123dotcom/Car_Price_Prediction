from flask import Flask, render_template, request, jsonify, send_file
import csv
import io
from datetime import datetime
from collections import defaultdict
import json

app = Flask(__name__)

expenses = []
savings_goal = 0.0

def parse_date_str(date_str):
    """Return datetime from 'YYYY-MM-DD' or try other common formats."""
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(date_str, fmt)
        except:
            continue
    raise ValueError(f"Unknown date format: {date_str}")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    return jsonify(expenses)

@app.route('/api/expenses', methods=['POST'])
def add_expense():
    global expenses
    data = request.get_json()
    
    date_val = data.get('date', '')
    name = data.get('name', '').strip()
    category = data.get('category', '').strip()
    amount_s = data.get('amount', '').strip()
    
    if not (date_val and name and category and amount_s):
        return jsonify({'error': 'Please fill Date, Name, Category and Amount.'}), 400
    
    try:
        amount = float(amount_s)
    except ValueError:
        return jsonify({'error': 'Please enter a valid number for amount.'}), 400
    
    try:
        dt = parse_date_str(date_val)
        date_norm = dt.strftime("%Y-%m-%d")
    except ValueError:
        return jsonify({'error': 'Could not parse the date. Use YYYY-MM-DD format.'}), 400
    
    expenses.append([date_norm, name, category, amount])
    return jsonify({'success': True})

@app.route('/api/expenses/<int:index>', methods=['DELETE'])
def delete_expense(index):
    global expenses
    if 0 <= index < len(expenses):
        expenses.pop(index)
        return jsonify({'success': True})
    return jsonify({'error': 'Invalid index'}), 400

@app.route('/api/expenses/save', methods=['POST'])
def save_expenses():
    global expenses
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Name", "Category", "Amount"])
    for r in expenses:
        writer.writerow([r[0], r[1], r[2], f"{r[3]:.2f}"])
    
    mem = io.BytesIO()
    mem.write(output.getvalue().encode('utf-8'))
    mem.seek(0)
    
    return send_file(
        mem,
        as_attachment=True,
        download_name='expenses.csv',
        mimetype='text/csv'
    )

@app.route('/api/expenses/load', methods=['POST'])
def load_expenses():
    global expenses
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    try:
        stream = io.StringIO(file.stream.read().decode('utf-8'))
        reader = csv.reader(stream)
        rows = list(reader)
        
        if rows and [c.strip().lower() for c in rows[0]] == ["date", "name", "category", "amount"]:
            rows = rows[1:]
        
        new = []
        for row in rows:
            if len(row) != 4:
                continue
            d, n, c, a = [x.strip() for x in row]
            try:
                amt = float(a)
            except:
                continue
            try:
                dt = parse_date_str(d)
                d_norm = dt.strftime("%Y-%m-%d")
            except:
                d_norm = d  
            new.append([d_norm, n, c, amt])
        
        expenses = new
        return jsonify({'success': True, 'count': len(expenses)})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/expenses/filtered', methods=['POST'])
def get_filtered_expenses():
    global expenses
    data = request.get_json()
    cat = data.get('category', '').strip().lower()
    mon = data.get('month', 'All')
    yr = data.get('year', 'All')
    
    filtered = []
    for r in expenses:
        try:
            dt = parse_date_str(r[0])
        except:
            try:
                dt = datetime.strptime(r[0], "%Y-%m-%d")
            except:
                continue
        ok = True
        if mon != "All":
            ok = ok and (dt.month == int(mon))
        if yr != "All":
            ok = ok and (dt.year == int(yr))
        if cat:
            ok = ok and (cat in r[2].lower())
        if ok:
            filtered.append(r)
    
    return jsonify(filtered)

@app.route('/api/expenses/export_filtered', methods=['POST'])
def export_filtered_expenses():
    data = request.get_json()
    filtered_data = data.get('data', [])
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Date", "Name", "Category", "Amount"])
    for r in filtered_data:
        writer.writerow([r[0], r[1], r[2], f"{r[3]:.2f}"])
    
    mem = io.BytesIO()
    mem.write(output.getvalue().encode('utf-8'))
    mem.seek(0)
    
    return send_file(
        mem,
        as_attachment=True,
        download_name='filtered_expenses.csv',
        mimetype='text/csv'
    )

@app.route('/api/chart/category', methods=['GET'])
def chart_by_category():
    global expenses
    totals = defaultdict(float)
    for r in expenses:
        totals[r[2]] += r[3]
    
    result = {
        'categories': list(totals.keys()),
        'amounts': list(totals.values())
    }
    return jsonify(result)

@app.route('/api/chart/monthly', methods=['GET'])
def monthly_trend():
    global expenses
    month_totals = defaultdict(float)  
    for r in expenses:
        try:
            dt = parse_date_str(r[0])
        except:
            continue
        key = dt.strftime("%Y-%m")
        if r[2].lower() != "income":
            month_totals[key] += r[3]
    
    if not month_totals:
        return jsonify({'error': 'No expense data available'}), 400
    
    keys = sorted(month_totals.keys())
    vals = [month_totals[k] for k in keys]
    
    result = {
        'months': keys,
        'amounts': vals
    }
    return jsonify(result)

@app.route('/api/goal', methods=['GET', 'POST'])
def savings_goal_handler():
    global savings_goal
    if request.method == 'GET':
        return jsonify({'goal': savings_goal})
    
    data = request.get_json()
    goal_str = data.get('goal', '').strip()
    
    if not goal_str:
        savings_goal = 0.0
        return jsonify({'success': True, 'goal': savings_goal})
    
    try:
        g = float(goal_str)
        if g < 0:
            raise ValueError
        savings_goal = g
        return jsonify({'success': True, 'goal': savings_goal})
    except:
        return jsonify({'error': 'Enter a valid positive number for goal.'}), 400

@app.route('/api/status', methods=['GET'])
def get_status():
    global expenses, savings_goal
    total_expense = sum(a for d, n, c, a in expenses if c.lower() != "income")
    total_income = sum(a for d, n, c, a in expenses if c.lower() == "income")
    balance = total_income - total_expense
    
    progress = 0
    if savings_goal > 0:
        progress = (balance / savings_goal) * 100
    
    return jsonify({
        'income': total_income,
        'expense': total_expense,
        'balance': balance,
        'goal': savings_goal,
        'progress': progress
    })

if __name__ == '__main__':
    app.run(debug=True)