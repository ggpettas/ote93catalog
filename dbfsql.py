from dbfread import DBF
import sqlite3
import os
import glob

folder = "."
sqlite_path = "converted.sqlite"

files = glob.glob(os.path.join(folder, "*.DBF")) + glob.glob(os.path.join(folder, "*.dbf"))

print("Found DBF files:", files)

if not files:
    raise FileNotFoundError(f"No DBF files found in folder: {folder}")

conn = sqlite3.connect(sqlite_path)
cur = conn.cursor()

for dbf_path in files:
    table_name = os.path.splitext(os.path.basename(dbf_path))[0]

    dbf = DBF(dbf_path, encoding="cp737", char_decode_errors="ignore")
    fields = dbf.field_names

    columns_sql = ", ".join([f'"{f}" TEXT' for f in fields])
    cur.execute(f'DROP TABLE IF EXISTS "{table_name}"')
    cur.execute(f'CREATE TABLE "{table_name}" ({columns_sql})')

    placeholders = ", ".join(["?"] * len(fields))
    columns = ", ".join([f'"{f}"' for f in fields])

    insert_sql = f'''
    INSERT INTO "{table_name}" ({columns})
    VALUES ({placeholders})
    '''

    count = 0
    for record in dbf:
        values = [record.get(f) for f in fields]
        cur.execute(insert_sql, values)
        count += 1

    print(f"Imported {dbf_path} as table {table_name}: {count} rows")

conn.commit()
conn.close()