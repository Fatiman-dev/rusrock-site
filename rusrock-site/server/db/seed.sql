INSERT OR IGNORE INTO albums (id, title, artist, year, cover, description) VALUES
('alb1','Альбом 1','Группа А',1992,'/covers/alb1.jpg','Классический альбом 90-х.'),
('alb2','Альбом 2','Группа Б',2001,'/covers/alb2.jpg','Альбом с заметным влиянием пост-панка.');

INSERT OR IGNORE INTO interviews (id, author, title, content) VALUES
('int1','Журналист X','Интервью с музыкантом Y','Текст интервью...');

INSERT OR IGNORE INTO reviews (id, album_id, author, rating, content) VALUES
('rev1','alb1','Критик Z',8,'Сильный релиз.');
