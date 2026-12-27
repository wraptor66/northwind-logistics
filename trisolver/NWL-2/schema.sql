CREATE TABLE dbo.[t_ws_trisolver_demo_ts_nwl_2_6] (
  id INT IDENTITY(1,1) PRIMARY KEY,
  [shipment_ref] NVARCHAR(50) NOT NULL,
  [origin] NVARCHAR(255) NOT NULL,
  [destination] NVARCHAR(255) NOT NULL,
  [weight_kg] DECIMAL(18,2) NOT NULL,
  [column_id] NVARCHAR(50) NOT NULL,
  [assigned_driver_id] INT NULL,
  [assigned_driver_name] NVARCHAR(255) NULL,
  [notes] NVARCHAR(MAX) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
)