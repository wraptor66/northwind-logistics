import json
from decimal import Decimal, InvalidOperation
from datetime import date, datetime

class ts_nwl_1_5:
    # FS_GEN_TENANT_TABLE_V1 (engine-generated; tenant comes only from _identity)
    BASE = 'ts_nwl_1_5'
    ADDS = [('shipment_id', 'NVARCHAR(255)'), ('customer', 'NVARCHAR(255)'), ('origin', 'NVARCHAR(255)'), ('destination', 'NVARCHAR(255)'), ('carrier', 'NVARCHAR(255)'), ('driver', 'NVARCHAR(255)'), ('status', 'NVARCHAR(255)'), ('priority', 'NVARCHAR(50)'), ('estimated_delivery', 'DATE'), ('packages', 'INT'), ('weight_lbs', 'DECIMAL(18,2)'), ('hours_delayed', 'DECIMAL(18,2)'), ('recovery_action', 'NVARCHAR(255)'), ('recovery_notes', 'NVARCHAR(MAX)')]
    FIELDS = [('shipment_id','str'), ('customer','str'), ('origin','str'), ('destination','str'), ('carrier','str'), ('driver','str'), ('status','str'), ('priority','str'), ('estimated_delivery','date'), ('packages','int'), ('weight_lbs','dec'), ('hours_delayed','dec'), ('recovery_action','str'), ('recovery_notes','str')]
    COLDEFS = 'id INT IDENTITY(1,1) PRIMARY KEY, [shipment_id] NVARCHAR(255) NOT NULL, [customer] NVARCHAR(255) NOT NULL, [origin] NVARCHAR(255) NOT NULL, [destination] NVARCHAR(255) NOT NULL, [carrier] NVARCHAR(255) NOT NULL, [driver] NVARCHAR(255) NOT NULL, [status] NVARCHAR(255) NOT NULL, [priority] NVARCHAR(50) NOT NULL, [estimated_delivery] DATE NULL, [packages] INT NOT NULL, [weight_lbs] DECIMAL(18,2) NOT NULL, [hours_delayed] DECIMAL(18,2) NOT NULL, [recovery_action] NVARCHAR(255) NULL, [recovery_notes] NVARCHAR(MAX) NULL, created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()'
    SEED = json.loads('[{"shipment_id": "NWL-1001", "customer": "Contoso Retail", "origin": "Los Angeles", "destination": "Denver", "carrier": "Western Freight", "driver": "Maria Gonzalez", "status": "Delayed", "priority": "High", "estimated_delivery": "2026-12-10", "packages": 42, "weight_lbs": 1840.0, "hours_delayed": 14.5, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1002", "customer": "Fabrikam Foods", "origin": "Dallas", "destination": "Chicago", "carrier": "Central Haul", "driver": "James Okafor", "status": "Delayed", "priority": "Critical", "estimated_delivery": "2026-12-09", "packages": 88, "weight_lbs": 4320.5, "hours_delayed": 27.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1003", "customer": "Adventure Works", "origin": "Seattle", "destination": "Portland", "carrier": "Pacific Carriers", "driver": "Lin Wei", "status": "Delayed", "priority": "Medium", "estimated_delivery": "2026-12-11", "packages": 15, "weight_lbs": 620.0, "hours_delayed": 6.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1004", "customer": "Tailspin Toys", "origin": "Atlanta", "destination": "Miami", "carrier": "Southern Express", "driver": "Carlos Rivera", "status": "Delayed", "priority": "Critical", "estimated_delivery": "2026-12-08", "packages": 130, "weight_lbs": 5100.75, "hours_delayed": 36.5, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1005", "customer": "Northwind Traders", "origin": "New York", "destination": "Philadelphia", "carrier": "Northeast Courier", "driver": "Sandra Kim", "status": "Delayed", "priority": "Low", "estimated_delivery": "2026-12-12", "packages": 8, "weight_lbs": 210.0, "hours_delayed": 3.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1006", "customer": "Woodgrove Bank Supplies", "origin": "Phoenix", "destination": "Las Vegas", "carrier": "Western Freight", "driver": "Tom Nakamura", "status": "Delayed", "priority": "High", "estimated_delivery": "2026-12-10", "packages": 54, "weight_lbs": 2200.0, "hours_delayed": 18.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1007", "customer": "Litware Medical", "origin": "Boston", "destination": "New York", "carrier": "Northeast Courier", "driver": "Priya Patel", "status": "Delayed", "priority": "Critical", "estimated_delivery": "2026-12-09", "packages": 24, "weight_lbs": 980.25, "hours_delayed": 22.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1008", "customer": "Relecloud Pharma", "origin": "Houston", "destination": "San Antonio", "carrier": "Central Haul", "driver": "Darnell Foster", "status": "Delayed", "priority": "High", "estimated_delivery": "2026-12-11", "packages": 67, "weight_lbs": 3150.0, "hours_delayed": 11.5, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1009", "customer": "Datum Electronics", "origin": "Minneapolis", "destination": "Milwaukee", "carrier": "Midwest Logistics", "driver": "Anna Johansson", "status": "Delayed", "priority": "Medium", "estimated_delivery": "2026-12-10", "packages": 31, "weight_lbs": 1420.0, "hours_delayed": 9.0, "recovery_action": null, "recovery_notes": null}, {"shipment_id": "NWL-1010", "customer": "Coho Winery", "origin": "San Francisco", "destination": "Sacramento", "carrier": "Pacific Carriers", "driver": "Miguel Santos", "status": "Delayed", "priority": "Low", "estimated_delivery": "2026-12-13", "packages": 60, "weight_lbs": 2800.0, "hours_delayed": 4.5, "recovery_action": null, "recovery_notes": null}]')
    SECRET = ()
    UNIQUE = ()

    @staticmethod
    def _hash(pw):
        import hashlib, os, base64
        salt = os.urandom(16)
        dk = hashlib.pbkdf2_hmac('sha256', str(pw).encode('utf-8'), salt, 200000)
        return 'pbkdf2_sha256$200000$' + base64.b64encode(salt).decode() + '$' + base64.b64encode(dk).decode()

    def _hash_legacy(self, conn):
        # secrets stored in plain text before this rule existed get hashed in place
        if not self.SECRET:
            return
        cur = conn.cursor()
        for s in self.SECRET:
            cur.execute('SELECT id, [' + s + '] FROM dbo.[' + self.TABLE + '] WHERE [' + s + '] IS NOT NULL AND [' + s + '] NOT LIKE ?', ('pbkdf2_sha256$%',))
            rows = cur.fetchall()
            for r in rows:
                cur.execute('UPDATE dbo.[' + self.TABLE + '] SET [' + s + '] = ? WHERE id = ?', (self._hash(r[1]), r[0]))
            if rows:
                conn.commit()

    def _tenant(self, request_data):
        ident = request_data.get('_identity')
        if not (isinstance(ident, dict) and ident.get('authenticated')):
            return None
        t = str(ident.get('tenant') or ident.get('tenantid') or '').strip()
        return t if (0 < len(t) <= 60 and all(c.isascii() and (c.isalnum() or c == '_') for c in t)) else None

    def _ensure(self, conn):
        cur = conn.cursor()
        cur.execute('SELECT OBJECT_ID(?)', ('dbo.' + self.TABLE,))
        if cur.fetchone()[0] is not None:
            # FS_GJM_SHARED_TABLE_V1: a shared table may predate this screen columns.
            cur.execute('SELECT name FROM sys.columns WHERE object_id = OBJECT_ID(?)', ('dbo.' + self.TABLE,))
            have = set(str(r[0]).lower() for r in cur.fetchall())
            missing = [a for a in self.ADDS if a[0].lower() not in have]
            for n, t in missing:
                cur.execute('ALTER TABLE dbo.[' + self.TABLE + '] ADD [' + n + '] ' + t + ' NULL')
            if missing:
                conn.commit()
            return
        cur.execute('CREATE TABLE dbo.[' + self.TABLE + '] (' + self.COLDEFS + ')')
        cats = dict(self.FIELDS)
        for row in self.SEED:
            cols = [c for c in row if c in cats]
            if not cols:
                continue
            cur.execute('INSERT INTO dbo.[' + self.TABLE + '] (' + ', '.join('[' + c + ']' for c in cols) + ') VALUES (' + ', '.join(self._ph(cats[c]) for c in cols) + ')', [self._val(cats[c], row[c]) for c in cols])
        conn.commit()

    def execute(self, conn, request_data):
        m = request_data.get('dynamicmethod', '')
        tenant = self._tenant(request_data)
        if not tenant:
            return {'ok': False, 'error': 'You are not signed in.'}
        self.TABLE = 't_' + tenant + '_' + self.BASE
        try:
            self._ensure(conn)
            self._hash_legacy(conn)
            if m == 'List':   return self.list_rows(conn)
            if m == 'Create': return self.write(conn, request_data, None)
            if m == 'Update': return self.write(conn, request_data, request_data.get('id'))
            if m == 'Delete': return self.delete(conn, request_data)
            return {'ok': False, 'error': 'Unknown method: ' + str(m)}
        except Exception as e:
            return {'ok': False, 'error': str(e)}

    def _val(self, cat, v):
        if v is None or v == '':
            return None
        try:
            if cat == 'int':  return int(v)
            if cat == 'dec':  return Decimal(str(v))
            if cat == 'bit':  return 1 if v in (True, 1, '1', 'true', 'True') else 0
        except (ValueError, TypeError, InvalidOperation):
            return None
        return str(v)

    def _ph(self, cat):
        if cat == 'date':     return 'CONVERT(date, ?)'
        if cat == 'datetime': return 'CONVERT(datetime2, ?)'
        return '?'

    def list_rows(self, conn):
        cols = ['id'] + [f[0] for f in self.FIELDS if f[0] not in self.SECRET] + ['created_at']
        cur = conn.cursor()
        cur.execute('SELECT ' + ', '.join('[' + c + ']' for c in cols) + ' FROM dbo.[' + self.TABLE + '] ORDER BY id DESC')
        out = []
        for r in cur.fetchall():
            d = {}
            for i, c in enumerate(cols):
                v = r[i]
                if isinstance(v, Decimal): v = float(v)
                elif isinstance(v, (date, datetime)): v = v.isoformat()
                d[c] = v
            out.append(d)
        return {'ok': True, 'rows': out}

    def write(self, conn, rd, rid):
        cur = conn.cursor()
        for u in self.UNIQUE:
            v = str(rd.get(u) or '').strip()
            if not v:
                continue
            cur.execute('SELECT COUNT(*) FROM dbo.[' + self.TABLE + '] WHERE LOWER(LTRIM(RTRIM([' + u + ']))) = LOWER(?) AND id <> ?', (v, int(rid) if rid else -1))
            if int(cur.fetchone()[0] or 0):
                return {'ok': False, 'error': 'That ' + u.replace('_', ' ') + ' is already in use.'}
        fields = []
        for f in self.FIELDS:
            if rid and f[0] not in rd:
                continue          # Update writes only the fields the request sends
            raw = rd.get(f[0])
            if f[0] in self.SECRET:
                if raw in (None, ''):
                    if rid:
                        continue  # blank secret on Update keeps the stored hash
                    fields.append((f, None))
                else:
                    fields.append((f, self._hash(raw)))
            else:
                fields.append((f, self._val(f[1], raw)))
        vals = [v for _, v in fields]
        if rid:
            if not fields:
                return {'ok': False, 'error': 'Nothing to update.'}
            sets = ', '.join('[' + f[0] + ']=' + self._ph(f[1]) for f, _ in fields)
            cur.execute('UPDATE dbo.[' + self.TABLE + '] SET ' + sets + ' WHERE id=?', vals + [int(rid)])
            conn.commit()
            return {'ok': True, 'id': int(rid)}
        cols = ', '.join('[' + f[0] + ']' for f, _ in fields)
        phs = ', '.join(self._ph(f[1]) for f, _ in fields)
        cur.execute('INSERT INTO dbo.[' + self.TABLE + '] (' + cols + ') OUTPUT INSERTED.id VALUES (' + phs + ')', vals)
        new_id = cur.fetchone()[0]
        conn.commit()
        return {'ok': True, 'id': new_id}

    def delete(self, conn, rd):
        rid = rd.get('id')
        if not rid:
            return {'ok': False, 'error': 'id required'}
        cur = conn.cursor()
        cur.execute('DELETE FROM dbo.[' + self.TABLE + '] WHERE id=?', (int(rid),))
        conn.commit()
        return {'ok': True}