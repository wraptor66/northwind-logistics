CREATE TABLE dbo.[t_ws_trisolver_demo_ts_nwl_17_12] (
  id INT IDENTITY(1,1) PRIMARY KEY,
  [shipment_id] NVARCHAR(32) NOT NULL,
  [customer] NVARCHAR(140) NOT NULL,
  [origin] NVARCHAR(120) NOT NULL,
  [destination] NVARCHAR(120) NOT NULL,
  [carrier] NVARCHAR(255) NOT NULL,
  [priority] NVARCHAR(255) NOT NULL,
  [estimated_delivery_date] DATE NOT NULL,
  [packages] INT NOT NULL,
  [weight_kg] DECIMAL(18,2) NOT NULL,
  [status] NVARCHAR(255) NOT NULL,
  [driver] NVARCHAR(255) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
)