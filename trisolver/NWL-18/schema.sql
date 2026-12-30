CREATE TABLE dbo.[t_ws_trisolver_demo_ts_nwl_18_13] (
  id INT IDENTITY(1,1) PRIMARY KEY,
  [shipment_id] NVARCHAR(255) NOT NULL,
  [code] NVARCHAR(40) NOT NULL,
  [severity] NVARCHAR(24) NOT NULL,
  [description] NVARCHAR(MAX) NOT NULL,
  [reported_at_utc] NVARCHAR(255) NOT NULL,
  [is_resolved] BIT NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
)