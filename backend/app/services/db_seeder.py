from sqlalchemy.orm import Session
from app.models.models import HealthcareProfessional, Product, User
from app.services.auth import get_password_hash

def seed_database(db: Session):
    # 1. Seed Users (Sales Reps)
    default_user = db.query(User).filter(User.email == "rep@crm.com").first()
    if not default_user:
        new_user = User(
            name="Alexander Fleming",
            email="rep@crm.com",
            password=get_password_hash("password123")
        )
        db.add(new_user)
        print("Default user rep@crm.com created (password: password123).")
    
    # 2. Seed HCPs (Healthcare Professionals)
    hcp_count = db.query(HealthcareProfessional).count()
    if hcp_count == 0:
        hcps = [
            HealthcareProfessional(name="Dr. John Watson", hospital="St. Jude Hospital", specialization="Cardiology", city="New York", phone="555-0199"),
            HealthcareProfessional(name="Dr. Sarah Connor", hospital="City General Clinic", specialization="Pediatrics", city="Chicago", phone="555-0144"),
            HealthcareProfessional(name="Dr. Gregory House", hospital="Princeton Plainsboro", specialization="Infectious Diseases", city="Princeton", phone="555-0130"),
            HealthcareProfessional(name="Dr. Stephen Strange", hospital="Metro General Hospital", specialization="Neurosurgery", city="New York", phone="555-0177"),
            HealthcareProfessional(name="Dr. Meredith Grey", hospital="Seattle Grace Hospital", specialization="General Surgery", city="Seattle", phone="555-0122")
        ]
        db.add_all(hcps)
        print(f"Seeded {len(hcps)} Healthcare Professionals.")
        
    # 3. Seed Products (Pharmaceutical Products)
    product_count = db.query(Product).count()
    if product_count == 0:
        products = [
            Product(name="Lipitor", category="Cardiovascular", description="Lipid-lowering agent used to reduce the risk of cardiovascular disease."),
            Product(name="Amoxil", category="Anti-infective", description="Broad-spectrum penicillin antibiotic used to treat bacterial infections."),
            Product(name="Humira", category="Immunology", description="Monoclonal antibody used to treat autoimmune diseases like rheumatoid arthritis."),
            Product(name="Nexium", category="Gastroenterology", description="Proton pump inhibitor used to treat gastroesophageal reflux disease (GERD).")
        ]
        db.add_all(products)
        print(f"Seeded {len(products)} Pharmaceutical Products.")
        
    db.commit()
