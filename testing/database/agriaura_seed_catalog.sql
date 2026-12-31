
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

LOCK TABLES `crops` WRITE;
/*!40000 ALTER TABLE `crops` DISABLE KEYS */;
INSERT INTO `crops` VALUES (1,'Tomato','Loamy soil pH 6.0–7.5','Kharif / Rabi','Regular watering, full sun 6–8 hrs','NPK 19:19:19 weekly','crop_tomato',6.0,7.5),(2,'Chili','Sandy loam soil','Kharif','Moderate watering, full sun','Organic compost + potash','crop_chili',5.5,7.5),(3,'Brinjal','Loamy soil','Kharif / Rabi','Regular watering, full sun','Farmyard manure','crop_brinjal',5.5,7.2),(4,'Ladies Finger','Well-drained loam','Summer / Kharif','Light watering, full sun','Vermicompost','crop_ladiesfinger',6.0,6.8),(5,'Onion','Sandy loam','Rabi','Moderate watering, full sun','DAP fertilizer','crop_onion',6.0,8.4),(6,'Cucumber','Loamy soil','Summer','Frequent watering, full sun','Organic compost','crop_cucumber',6.3,7.5),(7,'Carrot','Loose sandy soil','Winter','Light watering, partial sun','Bone meal','crop_carrot',5.5,7.8),(8,'Beans','Loamy soil','Kharif','Moderate watering, full sun','Nitrogen fertilizer','crop_beans',5.5,6.8),(9,'Spinach','Loamy soil','Winter','Regular watering, partial sun','Organic manure','crop_spinach',6.5,8.0),(10,'Coriander','Well-drained soil','Winter','Light watering, partial sun','Compost','crop_coriander',NULL,NULL),(11,'Mint','Moist loamy soil','All seasons','Frequent watering, partial sun','Organic compost','crop_mint',NULL,NULL),(12,'Tulsi','Loamy soil','All seasons','Moderate watering, full sun','Cow dung manure','crop_tulsi',NULL,NULL),(13,'Rose','Loamy soil','Winter','Moderate watering, full sun','Rose fertilizer','crop_rose',NULL,NULL),(14,'Sunflower','Well-drained soil','Summer','Light watering, full sun','Potash fertilizer','crop_sunflower',NULL,NULL);
/*!40000 ALTER TABLE `crops` ENABLE KEYS */;
UNLOCK TABLES;

LOCK TABLES `plants` WRITE;
/*!40000 ALTER TABLE `plants` DISABLE KEYS */;
INSERT INTO `plants` VALUES (1,'Tomato','Vegetables','Terrace','Clay','Full Sun','Easy'),(2,'Mint','Herbs','Balcony','Vertical','Partial Sun','Easy'),(3,'Rose','Flowers','Terrace','Clay','Full Sun','Medium'),(4,'Spinach','Leafy Greens','Balcony','Fabric','Partial Sun','Easy'),(5,'Chili','Vegetables','Terrace','Clay Pot','Full Sun','Easy'),(6,'Brinjal','Vegetables','Terrace','Grow Bag','Full Sun','Easy'),(7,'Ladies Finger','Vegetables','Rooftop','Grow Bag','Full Sun','Easy'),(8,'Onion','Vegetables','Balcony','Plastic Pot','Partial Sun','Easy'),(9,'Bottle Gourd','Vegetables','Terrace','Raised Bed','Full Sun','Medium'),(10,'Cucumber','Vegetables','Terrace','Vertical','Full Sun','Easy'),(11,'Carrot','Vegetables','Balcony','Deep Pot','Full Sun','Easy'),(12,'Beans','Vegetables','Rooftop','Grow Bag','Full Sun','Easy'),(13,'Radish','Vegetables','Balcony','Grow Bag','Partial Sun','Easy'),(14,'Capsicum','Vegetables','Indoor','Plastic Pot','Partial Sun','Easy'),(15,'Cauliflower','Vegetables','Terrace','Raised Bed','Full Sun','Medium'),(16,'Coriander','Herbs','Terrace','Grow Bag','Partial Sun','Easy'),(17,'Tulsi','Herbs','Balcony','Clay Pot','Full Sun','Easy'),(18,'Curry Leaves','Herbs','Terrace','Cement Pot','Full Sun','Easy'),(19,'Fenugreek','Herbs','Balcony','Grow Bag','Partial Sun','Easy'),(20,'Thyme','Herbs','Indoor','Clay Pot','Partial Sun','Medium'),(21,'Oregano','Herbs','Balcony','Plastic Pot','Full Sun','Easy'),(22,'Parsley','Herbs','Indoor','Plastic Pot','Partial Sun','Easy'),(23,'Marigold','Flowers','Balcony','Grow Bag','Full Sun','Easy'),(24,'Hibiscus','Flowers','Terrace','Cement Pot','Full Sun','Medium'),(25,'Jasmine','Flowers','Balcony','Clay Pot','Partial Sun','Easy'),(26,'Sunflower','Flowers','Rooftop','Grow Bag','Full Sun','Easy'),(27,'Petunia','Flowers','Balcony','Hanging Pot','Full Sun','Easy'),(28,'Strawberry','Fruits','Balcony','Hanging Pot','Full Sun','Medium'),(29,'Lemon','Fruits','Terrace','Cement Pot','Full Sun','Medium'),(30,'Papaya','Fruits','Rooftop','Grow Bag','Full Sun','Medium'),(31,'Guava','Fruits','Terrace','Grow Bag','Full Sun','Medium'),(32,'Pomegranate','Fruits','Terrace','Cement Pot','Full Sun','Medium'),(33,'Lettuce','Leafy Greens','Terrace','Grow Bag','Partial Sun','Easy'),(34,'Amaranthus','Leafy Greens','Balcony','Grow Bag','Partial Sun','Easy'),(35,'Mustard Greens','Leafy Greens','Terrace','Grow Bag','Partial Sun','Easy'),(36,'Swiss Chard','Leafy Greens','Indoor','Deep Pot','Partial Sun','Easy');
/*!40000 ALTER TABLE `plants` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

