CREATE TABLE dbo.[t_ws_trisolver_demo_ts_nwl_1_5] (
  id INT IDENTITY(1,1) PRIMARY KEY,
  [shipment_id] NVARCHAR(255) NOT NULL,
  [customer] NVARCHAR(255) NOT NULL,
  [origin] NVARCHAR(255) NOT NULL,
  [destination] NVARCHAR(255) NOT NULL,
  [carrier] NVARCHAR(255) NOT NULL,
  [driver] NVARCHAR(255) NOT NULL,
  [status] NVARCHAR(255) NOT NULL,
  [priority] NVARCHAR(50) NOT NULL,
  [estimated_delivery] DATE NULL,
  [packages] INT NOT NULL,
  [weight_lbs] DECIMAL(18,2) NOT NULL,
  [hours_delayed] DECIMAL(18,2) NOT NULL,
  [recovery_action] NVARCHAR(255) NULL,
  [recovery_notes] NVARCHAR(MAX) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
)