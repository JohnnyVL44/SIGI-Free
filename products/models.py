from django.db import models
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.core.validators import MinValueValidator
from django.db.models import Sum, Q
from django.shortcuts import render

# Create your models here.
class Category(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)

    def clean(self):
        cleaned_name = self.name.strip()

        if Category.objects.filter(name__iexact=cleaned_name).exclude(pk=self.pk).exists():
            raise ValidationError({
                "name": "Esta categoría ya existe"
            })

    def save(self, *args, **kwargs):
        self.name = self.name.strip().title()
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField(max_length=150)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    description = models.TextField(blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='products')
    stock = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Wallet(models.Model):
    name = models.CharField(
        max_length=100
    )

    description = models.CharField(
        max_length=255,
        blank=True
    )

    total = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        default=0.00
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.name

class WalletTransaction(models.Model):

    INCOME = 'income'
    EXPENSE = 'expense'

    TYPE_CHOICES = [
        (INCOME, 'Ingreso'),
        (EXPENSE, 'Egreso'),
    ]

    wallet = models.ForeignKey(
        Wallet,
        on_delete=models.PROTECT,
        related_name='transactions'
    )

    transaction_type = models.CharField(
        max_length=10,
        choices=TYPE_CHOICES
    )

    amount = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    description = models.CharField(
        max_length=255
    )

    date = models.DateTimeField(
        default=timezone.now
    )

    class Meta:
        ordering = ['-date', '-id']
        indexes = [
            models.Index(fields=['wallet', 'date']),
            models.Index(fields=['wallet', 'transaction_type']),
        ]

    def __str__(self):
        return f"{self.get_transaction_type_display()} - {self.amount}"

def wallet(request):
    wallet_obj = Wallet.objects.first()

    transactions = WalletTransaction.objects.filter(
        wallet=wallet_obj
    ).order_by('-date', '-id')

    totals = transactions.aggregate(
        income=Sum(
            'amount',
            filter=Q(transaction_type='income')
        ),
        expense=Sum(
            'amount',
            filter=Q(transaction_type='expense')
        )
    )

    context = {
        'wallet': wallet_obj,
        'total_income': totals['income'] or 0,
        'total_expense': totals['expense'] or 0,
        'transactions': transactions,
    }

    return render(request, 'wallet.html', context)