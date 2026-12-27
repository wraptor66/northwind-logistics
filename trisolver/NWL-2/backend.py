import json
from decimal import Decimal, InvalidOperation
from datetime import date, datetime

class ts_nwl_2_6:
    # FS_GEN_TENANT_TABLE_V1 (engine-generated; tenant comes only from _identity)
    BASE = 'ts_nwl_2_6'
    ADDS = [('shipment_ref', 'NVARCHAR(50)'), ('origin', 'NVARCHAR(255)'), ('destination', 'NVARCHAR(255)'), ('weight_kg', 'DECIMAL(18,2)'), ('column_id', 'NVARCHAR(50)'), ('assigned_driver_id', 'INT'), ('assigned_driver_name', 'NVARCHAR(255)'), ('notes', 'NVARCHAR(MAX)')]
    FIELDS = [('shipment_ref','str'), ('origin','str'), ('destination','str'), ('weight_kg','dec'), ('column_id','str'), ('assigned_driver_id','int'), ('assigned_driver_name','str'), ('notes','str')]
    COLDEFS = 'id INT IDENTITY(1,1) PRIMARY KEY, [shipment_ref] NVARCHAR(50) NOT NULL, [origin] NVARCHAR(255) NOT NULL, [destination] NVARCHAR(255) NOT NULL, [weight_kg] DECIMAL(18,2) NOT NULL, [column_id] NVARCHAR(50) NOT NULL, [assigned_driver_id] INT NULL, [assigned_driver_name] NVARCHAR(255) NULL, [notes] NVARCHAR(MAX) NULL, created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()'
    SEED = json.loads('[{"shipment_ref": "NWL-1001", "origin": "London", "destination": "Manchester", "weight_kg": 450.0, "column_id": "awaiting", "assigned_driver_id": null, "assigned_driver_name": null, "notes": "Fragile electronics"}, {"shipment_ref": "NWL-1002", "origin": "Birmingham", "destination": "Leeds", "weight_kg": 820.0, "column_id": "awaiting", "assigned_driver_id": null, "assigned_driver_name": null, "notes": null}, {"shipment_ref": "NWL-1003", "origin": "Bristol", "destination": "Sheffield", "weight_kg": 310.5, "column_id": "awaiting", "assigned_driver_id": null, "assigned_driver_name": null, "notes": "Perishable goods"}, {"shipment_ref": "NWL-1004", "origin": "Liverpool", "destination": "Nottingham", "weight_kg": 1200.0, "column_id": "in_transit", "assigned_driver_id": null, "assigned_driver_name": "Maria Santos", "notes": null}, {"shipment_ref": "NWL-1005", "origin": "Glasgow", "destination": "Edinburgh", "weight_kg": 650.75, "column_id": "in_transit", "assigned_driver_id": null, "assigned_driver_name": "James O\'Brien", "notes": null}, {"shipment_ref": "NWL-1006", "origin": "Cardiff", "destination": "Swansea", "weight_kg": 980.0, "column_id": "delayed", "assigned_driver_id": null, "assigned_driver_name": "Maria Santos", "notes": "Road closure on M4"}, {"shipment_ref": "NWL-1007", "origin": "Newcastle", "destination": "Sunderland", "weight_kg": 275.0, "column_id": "delivered", "assigned_driver_id": null, "assigned_driver_name": "Chen Wei", "notes": null}, {"shipment_ref": "NWL-1008", "origin": "Oxford", "destination": "Cambridge", "weight_kg": 530.0, "column_id": "delivered", "assigned_driver_id": null, "assigned_driver_name": "Priya Patel", "notes": null}, {"shipment_ref": "NWL-1009", "origin": "Norwich", "destination": "Ipswich", "weight_kg": 190.0, "column_id": "awaiting", "assigned_driver_id": null, "assigned_driver_name": null, "notes": null}, {"shipment_ref": "NWL-1010", "origin": "Exeter", "destination": "Plymouth", "weight_kg": 760.0, "column_id": "delayed", "assigned_driver_id": null, "assigned_driver_name": "James O\'Brien", "notes": "Driver vehicle fault"}]')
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