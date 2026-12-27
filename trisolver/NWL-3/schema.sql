CREATE TABLE dbo.[t_ws_trisolver_demo_ts_nwl_3_7] (
  id INT IDENTITY(1,1) PRIMARY KEY,
  [carrier_name] NVARCHAR(255) NOT NULL,
  [region] NVARCHAR(255) NOT NULL,
  [time_period] NVARCHAR(255) NOT NULL,
  [on_time_pct] DECIMAL(5,2) NOT NULL,
  [avg_transit_days] DECIMAL(5,2) NOT NULL,
  [cost_per_shipment] DECIMAL(18,2) NOT NULL,
  [damage_rate] DECIMAL(5,2) NOT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
)