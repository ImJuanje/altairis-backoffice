-- Solo inserta datos si las tablas están vacías
INSERT INTO hotel (nombre, pais, ciudad, categoria, direccion, activo)
SELECT * FROM (VALUES
  ('Hotel Palacio Real', 'España', 'Madrid', 5, 'Calle Gran Vía 1', true),
  ('Hotel Mediterráneo', 'España', 'Barcelona', 4, 'Paseo de Gracia 55', true),
  ('Hotel Sol y Mar', 'España', 'Valencia', 3, 'Avenida del Puerto 12', true),
  ('Hotel Alhambra Palace', 'España', 'Granada', 5, 'Calle Real de la Alhambra', true),
  ('Hotel Costa del Sol', 'España', 'Málaga', 4, 'Paseo Marítimo 33', true),
  ('Hotel Bilbao Arte', 'España', 'Bilbao', 4, 'Gran Vía Don Diego López de Haro 2', true),
  ('Hotel Sevilla Centro', 'España', 'Sevilla', 3, 'Calle Tetuán 5', true),
  ('Hotel Zaragoza Plaza', 'España', 'Zaragoza', 3, 'Plaza del Pilar 10', true)
) AS v(nombre, pais, ciudad, categoria, direccion, activo)
WHERE NOT EXISTS (SELECT 1 FROM hotel LIMIT 1);

-- Tipos de habitación (se insertan solo si no hay tipos)
INSERT INTO tipo_habitacion (hotel_id, nombre, descripcion, capacidad, precio_por_noche)
SELECT h.id, v.nombre, v.descripcion, v.capacidad, v.precio
FROM (VALUES
  ('Hotel Palacio Real', 'Habitación Individual', 'Habitación estándar con cama individual', 1, 85.00),
  ('Hotel Palacio Real', 'Habitación Doble', 'Habitación con cama doble o dos camas', 2, 140.00),
  ('Hotel Palacio Real', 'Suite Junior', 'Suite con salón independiente', 2, 250.00),
  ('Hotel Mediterráneo', 'Habitación Individual', 'Habitación estándar con vistas al mar', 1, 95.00),
  ('Hotel Mediterráneo', 'Habitación Doble Superior', 'Habitación doble con terraza', 2, 180.00),
  ('Hotel Sol y Mar', 'Habitación Estándar', 'Habitación cómoda y funcional', 2, 70.00),
  ('Hotel Sol y Mar', 'Suite', 'Suite con jacuzzi y vistas al mar', 2, 200.00),
  ('Hotel Alhambra Palace', 'Habitación Clásica', 'Habitación con decoración andaluza', 2, 160.00),
  ('Hotel Costa del Sol', 'Habitación Doble', 'Habitación con vistas a la piscina', 2, 110.00)
) AS v(hotel_nombre, nombre, descripcion, capacidad, precio)
JOIN hotel h ON h.nombre = v.hotel_nombre
WHERE NOT EXISTS (SELECT 1 FROM tipo_habitacion LIMIT 1);

-- Disponibilidad para los próximos 30 días
INSERT INTO disponibilidad (tipo_habitacion_id, fecha, total_habitaciones, habitaciones_disponibles)
SELECT 
  tr.id,
  CURRENT_DATE + s.day,
  10,
  floor(random() * 8 + 2)::int
FROM tipo_habitacion tr
CROSS JOIN generate_series(0, 30) AS s(day)
WHERE NOT EXISTS (SELECT 1 FROM disponibilidad LIMIT 1);

-- Reservas de ejemplo
INSERT INTO reserva (tipo_habitacion_id, hotel_id, nombre_cliente, email, fecha_entrada, fecha_salida, estado, precio_total, fecha_creacion)
SELECT 
  tr.id,
  h.id,
  v.nombre_cliente,
  v.email,
  CURRENT_DATE + v.offset_entrada,
  CURRENT_DATE + v.offset_salida,
  v.estado::varchar,
  tr.precio_por_noche * (v.offset_salida - v.offset_entrada),
  NOW() - (random() * interval '30 days')
FROM (VALUES
  ('Hotel Palacio Real', 'Habitación Doble', 'Carlos García', 'carlos@email.com', 2, 5, 'CONFIRMADA'),
  ('Hotel Palacio Real', 'Suite Junior', 'María López', 'maria@email.com', 3, 7, 'CONFIRMADA'),
  ('Hotel Mediterráneo', 'Habitación Doble Superior', 'Juan Martínez', 'juan@email.com', 1, 4, 'PENDIENTE'),
  ('Hotel Sol y Mar', 'Habitación Estándar', 'Ana Sánchez', 'ana@email.com', 5, 8, 'CONFIRMADA'),
  ('Hotel Alhambra Palace', 'Habitación Clásica', 'Pedro Rodríguez', 'pedro@email.com', 2, 6, 'PENDIENTE'),
  ('Hotel Palacio Real', 'Habitación Individual', 'Laura Fernández', 'laura@email.com', -5, -2, 'CONFIRMADA'),
  ('Hotel Costa del Sol', 'Habitación Doble', 'Miguel Torres', 'miguel@email.com', 10, 14, 'CONFIRMADA'),
  ('Hotel Mediterráneo', 'Habitación Individual', 'Sofia Ruiz', 'sofia@email.com', -10, -7, 'CANCELADA')
) AS v(hotel_nombre, tipo_nombre, nombre_cliente, email, offset_entrada, offset_salida, estado)
JOIN hotel h ON h.nombre = v.hotel_nombre
JOIN tipo_habitacion tr ON tr.hotel_id = h.id AND tr.nombre = v.tipo_nombre
WHERE NOT EXISTS (SELECT 1 FROM reserva LIMIT 1);